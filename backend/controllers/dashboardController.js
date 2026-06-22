const mongoose = require("mongoose");
const Medicine = require("../models/Medicine");
const User = require("../models/User");
const Order = require("../models/PurchaseOrder");
const Distributor = require("../models/Distributor");
const StockHistory = require("../models/StockHistory");
const Bill = require("../models/Bill");
const getAdminId = require("../utils/getAdminId");

const formatDateLabel = (date) =>
  date.toLocaleDateString("en-US", { weekday: "short" });

const buildRecentActivity = (logs) =>
  logs.map((log) => ({
    _id: log._id,
    action: log.type || "Inventory Updated",
    detail: `${log.medicine?.name || "Medicine"} ${log.note ? `- ${log.note}` : "stock updated"}`,
    by: log.by || "System",
    createdAt: log.createdAt,
  }));

// Returns today's and yesterday's IST date strings (YYYY-MM-DD) consistently
// with the snapshot written by billController.
const getISTDateStrings = () => {
  const ISToffset = 5.5 * 60 * 60 * 1000;
  const istNow = new Date(Date.now() + ISToffset);
  const todayDate = istNow.toISOString().split("T")[0];
  const istYesterday = new Date(Date.now() - 86400000 + ISToffset);
  const yesterdayDate = istYesterday.toISOString().split("T")[0];
  return { todayDate, yesterdayDate };
};

exports.getDashboardStats = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) return res.status(403).json({ message: "Not authorized" });

    const adminObjId = new mongoose.Types.ObjectId(adminId);

    // ── Medicine stats ────────────────────────────────────────────────────────
    const medicines = await Medicine.find({ adminId }).lean();
    const totalMedicines = medicines.length;
    const lowStock = medicines.filter((m) => m.stock > 0 && m.stock <= 20).length;
    const outOfStock = medicines.filter((m) => m.stock === 0).length;
    const nearExpiry = medicines.filter((m) => {
      const diffDays = (new Date(m.expiry) - new Date()) / (1000 * 60 * 60 * 24);
      return diffDays >= 0 && diffDays <= 30;
    }).length;

    // ── Staff / distributor / order counts ───────────────────────────────────
    const [totalStaff, totalDistributors, totalOrders, pendingOrders, deliveredOrders] =
      await Promise.all([
        User.countDocuments({ role: { $in: ["staff", "cashier", "inventory_staff"] }, adminId }),
        Distributor.countDocuments({ adminId }),
        Order.countDocuments({ adminId }),
        Order.countDocuments({ adminId, status: "Pending" }),
        Order.countDocuments({ adminId, status: "Delivered" }),
      ]);

    // ── Revenue aggregations via MongoDB (avoids loading all bills into memory) ─
    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const previousMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const previousMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);

    const { todayDate, yesterdayDate } = getISTDateStrings();
    const todayStart = new Date(todayDate + "T00:00:00.000+05:30");
    const todayEnd = new Date(todayDate + "T23:59:59.999+05:30");
    const yesterdayStart = new Date(yesterdayDate + "T00:00:00.000+05:30");
    const yesterdayEnd = new Date(yesterdayDate + "T23:59:59.999+05:30");

    const [
      revenueAgg,
      currentMonthAgg,
      previousMonthAgg,
      todayAgg,
      yesterdayAgg,
      profitAgg,
      salaryAgg,
    ] = await Promise.all([
      // Total revenue
      Bill.aggregate([
        { $match: { adminId: adminObjId } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      // Current month revenue
      Bill.aggregate([
        { $match: { adminId: adminObjId, createdAt: { $gte: currentMonthStart } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      // Previous month revenue
      Bill.aggregate([
        { $match: { adminId: adminObjId, createdAt: { $gte: previousMonthStart, $lte: previousMonthEnd } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      // Today revenue + bill count
      Bill.aggregate([
        { $match: { adminId: adminObjId, createdAt: { $gte: todayStart, $lte: todayEnd } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" }, count: { $sum: 1 } } },
      ]),
      // Yesterday revenue
      Bill.aggregate([
        { $match: { adminId: adminObjId, createdAt: { $gte: yesterdayStart, $lte: yesterdayEnd } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } },
      ]),
      // Gross profit (revenue - COGS)
      Bill.aggregate([
        { $match: { adminId: adminObjId } },
        {
          $group: {
            _id: null,
            grossProfit: {
              $sum: { $subtract: ["$totalAmount", { $multiply: ["$costPrice", "$quantity"] }] },
            },
          },
        },
      ]),
      // Total staff salaries
      User.aggregate([
        { $match: { adminId: adminObjId, role: { $in: ["staff", "cashier", "inventory_staff"] } } },
        { $group: { _id: null, total: { $sum: "$salary" } } },
      ]),
    ]);

    const totalRevenue = revenueAgg[0]?.total || 0;
    const currentMonthRevenue = currentMonthAgg[0]?.total || 0;
    const previousMonthRevenue = previousMonthAgg[0]?.total || 0;
    const todayRevenue = todayAgg[0]?.total || 0;
    const todayBillCount = todayAgg[0]?.count || 0;
    const yesterdayRevenue = yesterdayAgg[0]?.total || 0;
    const grossProfit = profitAgg[0]?.grossProfit || 0;
    const totalSalaries = salaryAgg[0]?.total || 0;
    const netProfit = grossProfit - totalSalaries;

    const revenueGrowth = previousMonthRevenue > 0
      ? Math.round(((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100)
      : currentMonthRevenue > 0 ? 100 : 0;

    const todayVsYesterdayGrowth = yesterdayRevenue > 0
      ? Math.round(((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100)
      : todayRevenue > 0 ? 100 : 0;

    // ── Medicine growth (month-over-month) ────────────────────────────────────
    const medicinesThisMonth = medicines.filter((m) => new Date(m.createdAt) >= currentMonthStart).length;
    const medicinesLastMonth = medicines.filter((m) => {
      const d = new Date(m.createdAt);
      return d >= previousMonthStart && d <= previousMonthEnd;
    }).length;
    const medicineGrowth = medicinesLastMonth > 0
      ? Math.round(((medicinesThisMonth - medicinesLastMonth) / medicinesLastMonth) * 100)
      : medicinesThisMonth > 0 ? 100 : 0;

    // ── 7-day operational chart ───────────────────────────────────────────────
    const sevenDaysAgo = new Date(now);
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const weekBills = await Bill.find({
      adminId,
      createdAt: { $gte: sevenDaysAgo },
    }).select("totalAmount createdAt").lean();

    const operationalPerformance = Array.from({ length: 7 }, (_, i) => {
      const day = new Date(sevenDaysAgo);
      day.setDate(sevenDaysAgo.getDate() + i);
      const dayStart = new Date(day); dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(day); dayEnd.setHours(23, 59, 59, 999);
      const dayBills = weekBills.filter((b) => {
        const t = new Date(b.createdAt);
        return t >= dayStart && t <= dayEnd;
      });
      return {
        day: formatDateLabel(day),
        sales: dayBills.reduce((s, b) => s + (b.totalAmount || 0), 0),
        orders: dayBills.length,
      };
    });

    const maxDailySales = Math.max(...operationalPerformance.map((d) => d.sales), 1);
    const maxDailyOrders = Math.max(...operationalPerformance.map((d) => d.orders), 1);
    const chartData = operationalPerformance.map((item) => ({
      ...item,
      salesPercent: Math.round((item.sales / maxDailySales) * 100),
      ordersPercent: Math.round((item.orders / maxDailyOrders) * 100),
    }));

    // ── Recent activity ───────────────────────────────────────────────────────
    const recentLogs = await StockHistory.find({ adminId })
      .populate("medicine", "name")
      .sort({ createdAt: -1 })
      .limit(4)
      .lean();

    // ── Stock health ──────────────────────────────────────────────────────────
    const stockHealth = {
      inStock: totalMedicines > 0 ? Math.round(((totalMedicines - lowStock - outOfStock) / totalMedicines) * 100) : 0,
      lowStock: totalMedicines > 0 ? Math.round((lowStock / totalMedicines) * 100) : 0,
      outOfStock: totalMedicines > 0 ? Math.round((outOfStock / totalMedicines) * 100) : 0,
      nearExpiry: totalMedicines > 0 ? Math.round((nearExpiry / totalMedicines) * 100) : 0,
    };

    res.status(200).json({
      totalMedicines, lowStock, outOfStock, nearExpiry,
      totalStaff, totalDistributors,
      totalOrders, pendingOrders, deliveredOrders,
      totalRevenue, currentMonthRevenue, revenueGrowth,
      todayRevenue, todayBillCount, yesterdayRevenue, todayVsYesterdayGrowth,
      medicineGrowth,
      grossProfit, netProfit,
      stockHealth, chartData,
      activityLogs: buildRecentActivity(recentLogs),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/dashboard/ai-payload — sends real pharmacy data to the ML model
exports.getAIPayload = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) return res.status(403).json({ message: "Not authorized" });

    const adminObjId = new mongoose.Types.ObjectId(adminId);

    const [bills, salaryAgg] = await Promise.all([
      Bill.find({ adminId }).populate("medicine", "name category").lean(),
      User.aggregate([
        { $match: { adminId: adminObjId, role: { $in: ["staff", "cashier", "inventory_staff"] } } },
        { $group: { _id: null, total: { $sum: "$salary" } } },
      ]),
    ]);

    const now = new Date();
    const currentMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const revenue = bills.reduce((s, b) => s + (b.totalAmount || 0), 0);
    const currentMonthRevenue = bills
      .filter((b) => new Date(b.createdAt) >= currentMonthStart)
      .reduce((s, b) => s + (b.totalAmount || 0), 0);
    const grossProfit = bills.reduce(
      (s, b) => s + ((b.totalAmount || 0) - (b.costPrice || 0) * (b.quantity || 0)),
      0
    );
    const totalSalaries = salaryAgg[0]?.total || 0;
    const netProfit = grossProfit - totalSalaries;

    res.status(200).json({
      revenue,
      customers: bills.length,
      units_sold: bills.reduce((s, b) => s + (b.quantity || 0), 0),
      bills: bills.map((b) => ({
        medicine_name: b.medicine?.name || "Unknown",
        quantity: b.quantity || 0,
        totalAmount: b.totalAmount || 0,
        category: b.medicine?.category || "Unknown",
        costPrice: b.costPrice || 0,
        createdAt: b.createdAt,
      })),
      pims_stats: { currentMonthRevenue, grossProfit, netProfit, totalSalaries },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
