const StockHistory = require("../models/StockHistory");
const getAdminId = require("../utils/getAdminId");

// Create Log — adminId is always taken from the token, never from the body
exports.createLog = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) return res.status(403).json({ message: "Not authorized" });
    const log = await StockHistory.create({ ...req.body, adminId });
    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get All Logs for the current admin
exports.getLogs = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) return res.status(403).json({ message: "Not authorized" });

    const { search, type } = req.query;
    const filter = { adminId };

    if (type && type !== "All") filter.type = type;

    let logs = await StockHistory.find(filter)
      .populate("medicine", "name")
      .sort({ createdAt: -1 });

    if (search) {
      const q = search.toLowerCase();
      logs = logs.filter((log) => {
        const medicineName = log.medicine?.name?.toLowerCase() || "";
        const by = log.by?.toLowerCase() || "";
        const note = log.note?.toLowerCase() || "";
        return medicineName.includes(q) || by.includes(q) || note.includes(q);
      });
    }

    res.json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
