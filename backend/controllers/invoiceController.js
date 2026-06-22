const Invoice = require("../models/Invoice");
const PurchaseOrder = require("../models/PurchaseOrder");
const Distributor = require("../models/Distributor");
const getAdminId = require("../utils/getAdminId");

const generateInvoiceId = () => `INV-${Date.now().toString().slice(-7)}`;

const isDistributor = (user) => user?.role?.toLowerCase() === "distributor";

// POST /api/invoices
exports.createInvoice = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) return res.status(403).json({ message: "Not authorized" });

    const {
      orderId, pharmacyName, pharmacyContact, distributorName,
      medicines, tax = 18, dueDate, notes,
      distributorUserId: bodyDistributorUserId,
    } = req.body;

    let orderRef = null;
    let medicineList = medicines;
    let distributorUserId = bodyDistributorUserId || null;
    let distributorProfileId = null;

    if (orderId) {
      const order = await PurchaseOrder.findOne({ _id: orderId, adminId });
      if (order) {
        orderRef = order._id;
        distributorProfileId = order.distributor || null;
        medicineList = order.medicines.map((m) => ({
          medicineName: m.medicineName,
          quantity: m.quantity,
          unitPrice: m.unitPrice,
          total: m.quantity * m.unitPrice,
        }));

        // Resolve distributorUserId from the profile's linkedUserId
        if (!distributorUserId && order.distributor) {
          const profile = await Distributor.findOne({
            _id: order.distributor,
            adminId,
          }).select("linkedUserId").lean();
          if (profile?.linkedUserId) distributorUserId = profile.linkedUserId;
        }
      }
    }

    const subtotal = medicineList.reduce(
      (sum, m) => sum + (m.total || m.quantity * m.unitPrice), 0
    );
    const taxAmount = parseFloat(((subtotal * tax) / 100).toFixed(2));
    const totalAmount = parseFloat((subtotal + taxAmount).toFixed(2));

    const invoice = await Invoice.create({
      invoiceId: generateInvoiceId(),
      order: orderRef,
      pharmacyName,
      pharmacyContact,
      distributorName: distributorName || "MedSupply Co.",
      medicines: medicineList.map((m) => ({
        ...m,
        total: m.total || m.quantity * m.unitPrice,
      })),
      subtotal,
      tax,
      taxAmount,
      totalAmount,
      paymentStatus: "Unpaid",
      dueDate: dueDate || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      notes,
      adminId,
      distributorUserId,
      distributor: distributorProfileId,
    });

    res.status(201).json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Builds the MongoDB filter for a distributor's invoice queries.
// Uses Distributor.linkedUserId as the single source of truth.
// scopeAdminId is passed for single-document ops to prevent a distributor
// linked with multiple admins from reading another admin's invoice by ID.
async function buildDistributorFilter(user, scopeAdminId = null) {
  const query = { linkedUserId: user._id };
  if (scopeAdminId) query.adminId = scopeAdminId;
  const profiles = await Distributor.find(query).select("_id").lean();
  const profileIds = profiles.map((p) => p._id);

  if (profileIds.length === 0) {
    return { distributorUserId: user._id };
  }

  const orderQuery = { distributor: { $in: profileIds } };
  if (scopeAdminId) orderQuery.adminId = scopeAdminId;
  const orders = await PurchaseOrder.find(orderQuery).select("_id").lean();
  const orderIds = orders.map((o) => o._id);

  return {
    $or: [
      { distributorUserId: user._id },
      { order: { $in: orderIds } },
      { distributor: { $in: profileIds } },
    ],
  };
}

// GET /api/invoices
exports.getInvoices = async (req, res) => {
  try {
    const { paymentStatus, search, order } = req.query;
    let filter = {};

    if (isDistributor(req.user)) {
      Object.assign(filter, await buildDistributorFilter(req.user));
    } else {
      const adminId = getAdminId(req.user);
      if (!adminId) return res.status(403).json({ message: "Not authorized" });
      filter.adminId = adminId;
    }

    if (paymentStatus && paymentStatus !== "All") filter.paymentStatus = paymentStatus;
    if (order) filter.order = order;
    if (search) {
      const searchOr = [
        { invoiceId: { $regex: search, $options: "i" } },
        { pharmacyName: { $regex: search, $options: "i" } },
      ];
      if (filter.$or) {
        filter.$and = [{ $or: filter.$or }, { $or: searchOr }];
        delete filter.$or;
      } else {
        filter.$or = searchOr;
      }
    }

    const invoices = await Invoice.find(filter).populate("order").sort({ createdAt: -1 });
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/invoices/:id
exports.getInvoice = async (req, res) => {
  try {
    let scopeFilter;
    if (isDistributor(req.user)) {
      const candidate = await Invoice.findById(req.params.id).select("adminId").lean();
      if (!candidate) return res.status(404).json({ message: "Invoice not found" });
      scopeFilter = await buildDistributorFilter(req.user, candidate.adminId);
    } else {
      scopeFilter = { adminId: getAdminId(req.user) };
    }
    const invoice = await Invoice.findOne({ _id: req.params.id, ...scopeFilter }).populate("order");
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PATCH /api/invoices/:id/payment
exports.updatePaymentStatus = async (req, res) => {
  try {
    let scopeFilter;
    if (isDistributor(req.user)) {
      const candidate = await Invoice.findById(req.params.id).select("adminId").lean();
      if (!candidate) return res.status(404).json({ message: "Invoice not found" });
      scopeFilter = await buildDistributorFilter(req.user, candidate.adminId);
    } else {
      const adminId = getAdminId(req.user);
      if (!adminId) return res.status(403).json({ message: "Not authorized" });
      scopeFilter = { adminId };
    }

    const { paymentStatus } = req.body;
    const update = { paymentStatus };
    if (paymentStatus === "Paid") update.paidOn = new Date();

    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, ...scopeFilter },
      update,
      { new: true }
    );
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });

    if (invoice.order) {
      await PurchaseOrder.findByIdAndUpdate(invoice.order, {
        paymentStatus: paymentStatus === "Paid" ? "Paid" : "Unpaid",
      });
    }

    res.json(invoice);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/invoices/:id
exports.deleteInvoice = async (req, res) => {
  try {
    let scopeFilter;
    if (isDistributor(req.user)) {
      const candidate = await Invoice.findById(req.params.id).select("adminId").lean();
      if (!candidate) return res.status(404).json({ message: "Invoice not found" });
      scopeFilter = await buildDistributorFilter(req.user, candidate.adminId);
    } else {
      const adminId = getAdminId(req.user);
      if (!adminId) return res.status(403).json({ message: "Not authorized" });
      scopeFilter = { adminId };
    }

    const invoice = await Invoice.findOneAndDelete({ _id: req.params.id, ...scopeFilter });
    if (!invoice) return res.status(404).json({ message: "Invoice not found" });
    res.json({ message: "Invoice deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/invoices/summary
exports.getInvoiceSummary = async (req, res) => {
  try {
    let baseFilter = {};
    if (isDistributor(req.user)) {
      Object.assign(baseFilter, await buildDistributorFilter(req.user));
    } else {
      const adminId = getAdminId(req.user);
      if (!adminId) return res.status(403).json({ message: "Not authorized" });
      baseFilter.adminId = adminId;
    }

    const [all, paid, unpaid, overdue] = await Promise.all([
      Invoice.find(baseFilter),
      Invoice.find({ ...baseFilter, paymentStatus: "Paid" }),
      Invoice.find({ ...baseFilter, paymentStatus: "Unpaid" }),
      Invoice.find({ ...baseFilter, paymentStatus: "Overdue" }),
    ]);

    res.json({
      total: all.length,
      paid: paid.length,
      unpaid: unpaid.length,
      overdue: overdue.length,
      totalRevenue: paid.reduce((s, i) => s + i.totalAmount, 0),
      totalPending: unpaid.reduce((s, i) => s + i.totalAmount, 0),
      totalOverdue: overdue.reduce((s, i) => s + i.totalAmount, 0),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
