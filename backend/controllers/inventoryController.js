const Medicine = require("../models/Medicine");
const StockHistory = require("../models/StockHistory");
const getAdminId = require("../utils/getAdminId");

const getMedicineStatus = (stock) => {
  if (stock === 0) return "Out of Stock";
  if (stock <= 20) return "Low Stock";
  return "In Stock";
};

const escapeRegex = (str = "") => str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// Create or restock medicine
exports.createMedicine = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const stock = Number(req.body.stock ?? req.body.quantity ?? 0);
    const status = getMedicineStatus(stock);

    // If medicine with same name exists for this admin, restock it
    const existing = await Medicine.findOne({
      name: { $regex: `^${escapeRegex(req.body.name)}$`, $options: "i" },
      adminId,
    });

    if (existing) {
      existing.stock += stock;
      existing.status = getMedicineStatus(existing.stock);
      if (req.body.batch) existing.batch = req.body.batch;
      if (req.body.price) existing.price = Number(req.body.price);
      if (req.body.costPrice !== undefined) existing.costPrice = Number(req.body.costPrice);
      if (req.body.expiry) existing.expiry = req.body.expiry;
      if (req.body.supplier) existing.supplier = req.body.supplier;
      await existing.save();

      await StockHistory.create({
        medicine: existing._id,
        type: "Stock In",
        quantity: stock,
        by: req.body.by || "Staff",
        note: `Restocked from ${existing.supplier}`,
        batch: existing.batch || "",
        adminId,
      });

      return res.status(200).json(existing);
    }

    const medicine = await Medicine.create({
      ...req.body,
      stock,
      status,
      adminId,
    });

    await StockHistory.create({
      medicine: medicine._id,
      type: "Stock In",
      quantity: stock,
      by: req.body.by || "Staff",
      note: `Initial stock added from ${medicine.supplier}`,
      batch: medicine.batch || "",
      adminId,
    });

    res.status(201).json(medicine);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getMedicines = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const { search, status, category } = req.query;
    const filter = { adminId };

    if (search) {
      filter.name = { $regex: escapeRegex(search), $options: "i" };
    }
    if (status && status !== "All") {
      filter.status = status;
    }
    if (category && category !== "All") {
      filter.category = category;
    }

    const medicines = await Medicine.find(filter).sort({ createdAt: -1 });
    res.status(200).json(medicines);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateMedicine = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    const previous = await Medicine.findOne({ _id: req.params.id, adminId });

    if (!previous) {
      return res.status(404).json({ message: "Medicine not found" });
    }

    if (req.body.stock !== undefined) {
      req.body.stock = Number(req.body.stock);
      req.body.status = getMedicineStatus(req.body.stock);
    }

    if (req.body.costPrice !== undefined) {
      req.body.costPrice = Number(req.body.costPrice);
    }

    const medicine = await Medicine.findByIdAndUpdate(req.params.id, req.body, {
      returnDocument: "after",
    });

    if (previous && req.body.stock !== undefined && previous.stock !== medicine.stock) {
      await StockHistory.create({
        medicine: medicine._id,
        type: medicine.stock > previous.stock ? "Stock In" : "Stock Out",
        quantity: Math.abs(medicine.stock - previous.stock),
        by: req.body.by || "Staff",
        note: "Inventory stock updated",
        batch: medicine.batch || "",
        adminId,
      });
    }

    res.status(200).json(medicine);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteMedicine = async (req, res) => {
  try {
    if (req.user.role !== "admin") {
      return res.status(403).json({ message: "Only admins can delete medicines" });
    }
    const adminId = req.user._id;
    const medicine = await Medicine.findOne({ _id: req.params.id, adminId });

    if (!medicine) {
      return res.status(404).json({ message: "Medicine not found" });
    }

    await StockHistory.deleteMany({ medicine: medicine._id, adminId });
    await Medicine.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Deleted Successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
