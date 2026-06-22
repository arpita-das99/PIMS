const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Distributor = require("../models/Distributor");
const Order = require("../models/PurchaseOrder");
const StockHistory = require("../models/StockHistory");

const publicUserFields = "-password";

const toPharmacy = (user) => ({
  _id: user._id,
  name: user.name,
  owner: user.username || user.name,
  location: user.location || "Not set",
  staff: 0,
  email: user.email,
  phone: user.phone,
  status: user.status || "Active",
  createdAt: user.createdAt,
});

exports.getOverview = async (req, res) => {
  try {
    const [
      totalPharmacies,
      totalDistributors,
      totalUsers,
      pendingApprovals,
      orders,
      recentLogs,
      pharmacies,
    ] = await Promise.all([
      User.countDocuments({ role: "admin" }),
      Distributor.countDocuments(),
      User.countDocuments(),
      User.countDocuments({ role: "admin", status: "Inactive" }),
      Order.find().lean(),
      StockHistory.find().sort({ createdAt: -1 }).limit(6).lean(),
      User.find({ role: "admin" }).select(publicUserFields).sort({ createdAt: -1 }).limit(5).lean(),
    ]);

    const totalRevenue = orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0);

    const pharmacyRevMap = {};
    orders.forEach((order) => {
      const id = order.adminId?.toString();
      if (id) pharmacyRevMap[id] = (pharmacyRevMap[id] || 0) + (order.totalAmount || 0);
    });

    res.json({
      statCards: [
        { label: "Total Pharmacies", value: totalPharmacies, sub: "Registered on platform", trend: `${pendingApprovals} pending`, up: pendingApprovals === 0, color: "stat-teal" },
        { label: "Total Distributors", value: totalDistributors, sub: "Active distributors", trend: "Live suppliers", up: true, color: "stat-green" },
        { label: "Total Users", value: totalUsers, sub: "Across all roles", trend: "Current accounts", up: true, color: "stat-indigo" },
        { label: "Total Revenue", value: `₹${totalRevenue}`, sub: "Order revenue", trend: "From orders", up: true, color: "stat-green" },
        { label: "Pending Approvals", value: pendingApprovals, sub: "Pharmacies awaiting review", trend: pendingApprovals > 0 ? "Action needed" : "All clear", up: pendingApprovals === 0, color: "stat-amber" },
        { label: "API Uptime", value: "Online", sub: "Backend status", trend: "All systems normal", up: true, color: "stat-teal" },
      ],
      recentActivity: recentLogs.map((log, index) => ({
        action: log.type || "Stock updated",
        detail: `${log.medicine || "Medicine"} - ${log.note || "Inventory activity"}`,
        time: log.createdAt,
        dot: ["dot-teal", "dot-green", "dot-indigo", "dot-amber", "dot-red"][index % 5],
      })),
      topPharmacies: pharmacies.map((pharmacy) => ({
        name: pharmacy.name,
        city: pharmacy.location || "Not set",
        revenue: `₹${pharmacyRevMap[pharmacy._id.toString()] || 0}`,
        status: pharmacy.status || "Active",
      })),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getUsers = async (req, res) => {
  try {
    const users = await User.find().select(publicUserFields).sort({ createdAt: -1 });
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPharmacies = async (req, res) => {
  try {
    const pharmacies = await User.find({ role: "admin" })
      .select(publicUserFields)
      .sort({ createdAt: -1 });

    res.json(pharmacies.map(toPharmacy));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createPharmacy = async (req, res) => {
  try {
    const { name, owner, email, phone, location, password } = req.body;

    const existing = await User.findOne({
      $or: [{ email }, { phone }],
    });

    if (existing) {
      return res.status(400).json({ message: "Pharmacy already exists" });
    }

    const hashedPassword = await bcrypt.hash(password || phone || "password123", 10);

    const pharmacy = await User.create({
      name,
      username: owner,
      email,
      phone,
      location,
      password: hashedPassword,
      role: "admin",
      status: req.body.status || "Active",
    });

    res.status(201).json(toPharmacy(pharmacy));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getPendingApprovals = async (req, res) => {
  try {
    const approvals = await User.find({ role: "admin", status: "Inactive" })
      .select(publicUserFields)
      .sort({ createdAt: -1 });

    res.json(approvals.map(toPharmacy));
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getRoleOverview = async (req, res) => {
  try {
    const roles = await User.aggregate([
      {
        $group: {
          _id: "$role",
          count: { $sum: 1 },
        },
      },
    ]);

    const counts = roles.reduce((acc, role) => {
      acc[role._id] = role.count;
      return acc;
    }, {});

    res.json({
      admins: counts.admin || 0,
      staff: (counts.staff || 0) + (counts.cashier || 0) + (counts.inventory_staff || 0),
      distributors: counts.distributor || 0,
      pharmacies: counts.admin || 0,
      superadmins: counts.superadmin || 0,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
