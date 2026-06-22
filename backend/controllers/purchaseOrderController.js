const Order = require("../models/PurchaseOrder");
const Medicine = require("../models/Medicine");
const StockHistory = require("../models/StockHistory");
const Notification = require("../models/Notification");
const Invoice = require("../models/Invoice");
const Distributor = require("../models/Distributor");
const getAdminId = require("../utils/getAdminId");

const generateOrderId = () => `ORD-${Date.now().toString().slice(-6)}`;

const escapeRegex = (str = "") => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const DEFAULT_MARKUP = 1.2;

const getMedicineStatus = (stock) => {
  if (stock === 0) return "Out of Stock";
  if (stock <= 20) return "Low Stock";
  return "In Stock";
};

// Returns the Distributor profile IDs that belong to the given distributor user,
// optionally scoped to a single admin's profiles.
// Relies solely on Distributor.linkedUserId — set deterministically on link-accept.
async function getDistributorProfileIds(user, scopeAdminId = null) {
  const query = { linkedUserId: user._id };
  if (scopeAdminId) query.adminId = scopeAdminId;
  const profiles = await Distributor.find(query).select("_id").lean();
  return profiles.map((p) => p._id.toString());
}

// ─── CREATE ORDER ──────────────────────────────────────────────────────────────
exports.createOrder = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) return res.status(403).json({ message: "Not authorized" });

    const { distributor, expectedDeliveryDate } = req.body;
    let medicines = req.body.medicines;

    if (typeof medicines === "string") {
      try { medicines = JSON.parse(medicines); } catch {
        return res.status(400).json({ message: "Invalid medicines format" });
      }
    }
    if (!Array.isArray(medicines) || medicines.length === 0) {
      return res.status(400).json({ message: "medicines must be a non-empty array" });
    }

    medicines = medicines.map((item) => ({
      medicineName: String(item.medicineName || "").trim(),
      quantity: Number(item.quantity) || 0,
      unitPrice: Number(item.unitPrice) || 0,
    }));

    const invalid = medicines.find((m) => !m.medicineName || m.quantity < 1 || m.unitPrice <= 0);
    if (invalid) {
      return res.status(400).json({
        message: "Each medicine must have a name, quantity >= 1, and unitPrice > 0",
      });
    }

    const totalAmount = medicines.reduce((sum, m) => sum + m.quantity * m.unitPrice, 0);
    const createdBy = req.user._id || req.user.id;

    const order = await Order.create({
      orderId: generateOrderId(),
      distributor,
      medicines,
      totalAmount,
      expectedDeliveryDate,
      createdBy,
      adminId,
    });

    // Resolve the distributor user via the profile's linkedUserId (set on link-accept).
    // Scoping to adminId ensures we only read a profile that belongs to this pharmacy.
    const distProfile = await Distributor.findOne({ _id: distributor, adminId });
    const resolvedDistributorUserId = distProfile?.linkedUserId || null;

    // Auto-create invoice
    try {
      const taxRate = 18;
      const taxAmount = parseFloat(((totalAmount * taxRate) / 100).toFixed(2));
      const totalWithTax = parseFloat((totalAmount + taxAmount).toFixed(2));
      await Invoice.create({
        invoiceId: `INV-${Date.now().toString().slice(-7)}`,
        order: order._id,
        pharmacyName: req.user?.name || "Pharmacy Admin",
        distributorName: distProfile?.company || "Distributor",
        medicines: medicines.map((m) => ({
          medicineName: m.medicineName,
          quantity: m.quantity,
          unitPrice: m.unitPrice,
          total: m.quantity * m.unitPrice,
        })),
        subtotal: totalAmount,
        tax: taxRate,
        taxAmount,
        totalAmount: totalWithTax,
        paymentStatus: "Unpaid",
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        adminId,
        distributorUserId: resolvedDistributorUserId,
        distributor: distributor || null,
      });
    } catch (invoiceErr) {
      console.error("Invoice auto-create error:", invoiceErr.message);
    }

    // Notify the distributor
    try {
      await Notification.create({
        pharmacyId: adminId,
        message: `New order ${order.orderId} has been placed and is awaiting your approval.`,
        type: "order_request",
        senderName: req.user?.name || "Pharmacy",
        targetRole: "distributor",
        senderRole: "admin",
        read: false,
        relatedId: order._id,
        recipientId: resolvedDistributorUserId,
      });
    } catch (notifErr) {
      console.error("Notification error:", notifErr.message);
    }

    res.status(201).json(order);
  } catch (error) {
    console.error("createOrder error:", error.message, error.stack);
    res.status(500).json({ message: error.message });
  }
};

// ─── GET ALL ORDERS ────────────────────────────────────────────────────────────
exports.getOrders = async (req, res) => {
  try {
    let filter = {};

    if (req.user.role === "distributor") {
      const profileIds = await getDistributorProfileIds(req.user);
      if (profileIds.length === 0) return res.json([]);
      filter.distributor = { $in: profileIds };
    } else {
      const adminId = getAdminId(req.user);
      if (!adminId) return res.status(403).json({ message: "Not authorized" });
      filter.adminId = adminId;
    }

    const { status, search, distributorId } = req.query;

    if (status && status !== "All") filter.status = status;
    if (search) filter.$or = [{ orderId: { $regex: escapeRegex(search), $options: "i" } }];
    if (distributorId && req.user.role !== "distributor") filter.distributor = distributorId;

    const orders = await Order.find(filter)
      .populate("distributor")
      .populate("createdBy", "name phone role")
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── UPDATE ORDER ──────────────────────────────────────────────────────────────
exports.updateOrder = async (req, res) => {
  try {
    const existing = await Order.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Order not found" });

    if (req.user.role === "distributor") {
      const profileIds = await getDistributorProfileIds(req.user, existing.adminId);
      if (!profileIds.includes(existing.distributor.toString())) {
        return res.status(403).json({ message: "Not authorized" });
      }
    } else {
      const adminId = getAdminId(req.user);
      if (!adminId || existing.adminId.toString() !== adminId.toString()) {
        return res.status(403).json({ message: "Not authorized" });
      }
    }

    const order = await Order.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
    }).populate("distributor").populate("createdBy", "name phone role");

    // When delivered, update stock
    if (req.body.status === "Delivered" && existing.status !== "Delivered") {
      for (const item of order.medicines) {
        let medicine = await Medicine.findOne({
          name: { $regex: `^${escapeRegex(item.medicineName)}$`, $options: "i" },
          adminId: existing.adminId,
        });

        if (medicine) {
          medicine.stock += Number(item.quantity);
          medicine.costPrice = Number(item.unitPrice) || medicine.costPrice;
          if (!medicine.price || medicine.price <= medicine.costPrice) {
            medicine.price = parseFloat((medicine.costPrice * DEFAULT_MARKUP).toFixed(2));
          }
          medicine.status = getMedicineStatus(medicine.stock);
          await medicine.save();
        } else {
          medicine = await Medicine.create({
            name: item.medicineName,
            adminId: existing.adminId,
            category: "General",
            batch: `PO-${order.orderId}`,
            stock: Number(item.quantity),
            costPrice: Number(item.unitPrice) || 0,
            price: parseFloat(((Number(item.unitPrice) || 0) * DEFAULT_MARKUP).toFixed(2)),
            expiry: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
            supplier: order.distributor?.company || "Distributor",
            status: getMedicineStatus(Number(item.quantity)),
          });
        }

        await StockHistory.create({
          medicine: medicine._id,
          type: "Stock In",
          quantity: item.quantity,
          by: "Purchase Order",
          note: `Received via order ${order.orderId} @ ₹${item.unitPrice}/unit`,
          batch: medicine.batch || "",
          adminId: existing.adminId,
        });
      }

      try {
        await Notification.create({
          pharmacyId: existing.adminId,
          message: `Order ${order.orderId} has been delivered. Stock has been updated.`,
          type: "order_request",
          senderName: order.distributor?.company || "Distributor",
          targetRole: "admin",
          senderRole: "distributor",
          read: false,
          relatedId: order._id,
        });
      } catch (e) { console.error("Notify error:", e.message); }
    }

    if (req.body.status === "Approved" && existing.status === "Pending") {
      try {
        await Notification.create({
          pharmacyId: existing.adminId,
          message: `Order ${order.orderId} has been approved by ${order.distributor?.company || "the distributor"}.`,
          type: "order_request",
          senderName: order.distributor?.company || "Distributor",
          targetRole: "admin",
          senderRole: "distributor",
          read: false,
          relatedId: order._id,
        });
      } catch (e) { console.error("Notify error:", e.message); }
    }

    if (req.body.status === "Shipped" && existing.status === "Approved") {
      try {
        await Notification.create({
          pharmacyId: existing.adminId,
          message: `Order ${order.orderId} has been shipped. Driver: ${order.driverName || "TBD"}, Vehicle: ${order.vehicleNumber || "TBD"}.`,
          type: "order_request",
          senderName: order.distributor?.company || "Distributor",
          targetRole: "admin",
          senderRole: "distributor",
          read: false,
          relatedId: order._id,
        });
      } catch (e) { console.error("Notify error:", e.message); }
    }

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── UPDATE DELIVERY TRACKING INFO ─────────────────────────────────────────────
exports.updateDeliveryTracking = async (req, res) => {
  try {
    const existing = await Order.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: "Order not found" });

    if (req.user.role === "distributor") {
      const profileIds = await getDistributorProfileIds(req.user, existing.adminId);
      if (!profileIds.includes(existing.distributor.toString())) {
        return res.status(403).json({ message: "Not authorized" });
      }
    } else {
      const adminId = getAdminId(req.user);
      if (!adminId || existing.adminId.toString() !== adminId.toString()) {
        return res.status(403).json({ message: "Not authorized" });
      }
    }

    const { driverName, vehicleNumber, estimatedDeliveryTime, trackingNotes } = req.body;
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { driverName, vehicleNumber, estimatedDeliveryTime, trackingNotes },
      { returnDocument: "after" }
    ).populate("distributor");

    res.json(order);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ─── DELETE ORDER ──────────────────────────────────────────────────────────────
exports.deleteOrder = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) return res.status(403).json({ message: "Not authorized" });
    const order = await Order.findOneAndDelete({ _id: req.params.id, adminId });
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json({ message: "Order Deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
