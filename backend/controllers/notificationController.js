const Notification = require("../models/Notification");
const User = require("../models/User");
const getAdminId = require("../utils/getAdminId");

// POST /api/notifications — Staff/Distributor sends a notification
exports.createNotification = async (req, res) => {
  try {
    const { message, type, senderName, pharmacyId, targetRole, senderRole } = req.body;

    const resolvedPharmacyId = pharmacyId || getAdminId(req.user) || req.user._id;

    const validSenderRoles = ["admin", "staff", "distributor", "system"];
    const rawRole = senderRole || req.user?.role || "staff";
    const resolvedSenderRole = validSenderRoles.includes(rawRole) ? rawRole : "staff";

    const notification = await Notification.create({
      pharmacyId: resolvedPharmacyId,
      message,
      type: type || "general",
      senderName: senderName || req.user?.name || "Staff Member",
      targetRole: targetRole || "admin",
      senderRole: resolvedSenderRole,
    });

    res.status(201).json(notification);
  } catch (error) {
    console.error("createNotification error:", error);
    res.status(500).json({ message: error.message, details: error.errors || error.stack });
  }
};

// GET /api/notifications — Fetch notifications scoped to the current user
exports.getNotifications = async (req, res) => {
  try {
    const { targetRole } = req.query;
    const filter = {};

    if (targetRole) {
      filter.$or = [{ targetRole }, { targetRole: "all" }];
    }

    if (req.user.role === "distributor") {
      filter.recipientId = req.user._id;
    } else if (req.user.role === "admin") {
      // Include notifications saved under admin's own ID AND any of their staff's IDs
      const staffUsers = await User.find({ adminId: req.user._id }, "_id");
      const relatedIds = [req.user._id, ...staffUsers.map((s) => s._id)];
      filter.pharmacyId = { $in: relatedIds };
    } else {
      const adminId = getAdminId(req.user);
      if (adminId) filter.pharmacyId = adminId;
    }

    const notifications = await Notification.find(filter).sort({ createdAt: -1 });
    res.json(notifications);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PATCH /api/notifications/:id/read — Mark one notification as read
exports.markAsRead = async (req, res) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role === "distributor") {
      filter.recipientId = req.user._id;
    } else {
      const adminId = getAdminId(req.user);
      if (adminId) filter.pharmacyId = adminId;
    }
    const notification = await Notification.findOneAndUpdate(
      filter,
      { read: true },
      { returnDocument: "after" }
    );
    if (!notification) return res.status(404).json({ message: "Notification not found" });
    res.json(notification);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// PATCH /api/notifications/read-all — Mark all (optionally by targetRole) as read
exports.markAllAsRead = async (req, res) => {
  try {
    const { targetRole } = req.query;
    const filter = { read: false };
    if (targetRole) filter.targetRole = targetRole;

    if (req.user.role === "distributor") {
      filter.recipientId = req.user._id;
    } else {
      const adminId = getAdminId(req.user);
      if (adminId) filter.pharmacyId = adminId;
    }

    await Notification.updateMany(filter, { read: true });
    res.json({ message: "All notifications marked as read" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// DELETE /api/notifications/:id — Delete a notification
exports.deleteNotification = async (req, res) => {
  try {
    const filter = { _id: req.params.id };
    if (req.user.role === "distributor") {
      filter.recipientId = req.user._id;
    } else {
      const adminId = getAdminId(req.user);
      if (adminId) filter.pharmacyId = adminId;
    }
    const notification = await Notification.findOneAndDelete(filter);
    if (!notification) return res.status(404).json({ message: "Notification not found" });
    res.json({ message: "Notification deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

