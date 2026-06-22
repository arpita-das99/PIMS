const mongoose = require("mongoose");
const Bill = require("../models/Bill");
const Medicine = require("../models/Medicine");
const StockHistory = require("../models/StockHistory");
const getAdminId = require("../utils/getAdminId");
const DailySnapshot = require("../models/DailySnapshot");
const User = require("../models/User");

const generateBillNumber = () => `BILL-${Date.now().toString().slice(-6)}`;

const getMedicineStatus = (stock) => {
  if (stock === 0) return "Out of Stock";
  if (stock <= 20) return "Low Stock";
  return "In Stock";
};

// Create Bill
exports.createBill = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const { customer, medicineId, quantity, createdBy } = req.body;

    const medicine = await Medicine.findOne({ _id: medicineId, adminId });

    if (!medicine) {
      return res.status(404).json({ message: "Medicine not found" });
    }

    if (medicine.stock < quantity) {
      return res.status(400).json({ message: "Insufficient stock" });
    }

    const unitPrice = medicine.price;
    const costPrice = medicine.costPrice || 0;
    const totalAmount = Number(unitPrice) * Number(quantity);

    medicine.stock = medicine.stock - Number(quantity);
    medicine.status = getMedicineStatus(medicine.stock);
    await medicine.save();

    const bill = await Bill.create({
      billNumber: generateBillNumber(),
      customer,
      medicine: medicine._id,
      quantity,
      unitPrice,
      costPrice,
      totalAmount,
      createdBy: createdBy || null,
      adminId,
    });

    await StockHistory.create({
      medicine: medicine._id,
      type: "Sold",
      quantity,
      by: customer,
      note: `Sold through ${bill.billNumber}`,
      batch: medicine.batch || "",
      adminId,
    });

    const populatedBill = await Bill.findById(bill._id).populate("medicine", "name");

    try {
      const now = new Date();
      const ISToffset = 5.5 * 60 * 60 * 1000;
      const istNow = new Date(now.getTime() + ISToffset);
      const todayDate = istNow.toISOString().split("T")[0];

      const dayStart = new Date(todayDate + "T00:00:00.000+05:30");
      const dayEnd   = new Date(todayDate + "T23:59:59.999+05:30");

      const todayBills = await Bill.find({
        adminId,
        createdAt: { $gte: dayStart, $lte: dayEnd },
      }).lean();

      const revenue = todayBills.reduce((sum, b) => sum + (b.totalAmount || 0), 0);
      const cogs = todayBills.reduce((sum, b) => sum + ((b.costPrice || 0) * (b.quantity || 0)), 0);
      const grossProfit = revenue - cogs;

      const staffSalaries = await User.aggregate([
        {
          $match: {
            adminId: new mongoose.Types.ObjectId(adminId),
            role: { $in: ["staff", "cashier", "inventory_staff"] },
          },
        },
        { $group: { _id: null, total: { $sum: "$salary" } } },
      ]);
      const totalSalaries = staffSalaries[0]?.total || 0;
      const netProfit = grossProfit - totalSalaries;

      await DailySnapshot.findOneAndUpdate(
        { adminId, date: todayDate },
        {
          $set: {
            revenue,
            cogs,
            grossProfit,
            netProfit,
            totalSales: todayBills.length,
            totalSalaries,
          },
        },
        { upsert: true, new: true }
      );
    } catch (snapshotError) {
      console.error("Snapshot update failed:", snapshotError.message);
    }

    res.status(201).json(populatedBill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Bills for the current admin
exports.getBills = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) {
      return res.status(403).json({ message: "Not authorized" });
    }

    const bills = await Bill.find({ adminId })
      .populate("medicine", "name")
      .sort({ createdAt: -1 });
    res.status(200).json(bills);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get Single Bill
exports.getBillById = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    const bill = await Bill.findOne({ _id: req.params.id, adminId }).populate("medicine", "name");
    if (!bill) {
      return res.status(404).json({ message: "Bill not found" });
    }
    res.status(200).json(bill);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
