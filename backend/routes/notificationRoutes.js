const express = require("express");
const router = express.Router();
const {
  createNotification,
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} = require("../controllers/notificationController");
const { protect } = require("../middleware/authMiddleware");

// IMPORTANT: /read-all must be defined BEFORE /:id/read to avoid route conflict
router.patch("/read-all", protect, markAllAsRead);

router.post("/", protect, createNotification);
router.get("/", protect, getNotifications);
router.patch("/:id/read", protect, markAsRead);
router.delete("/:id", protect, deleteNotification);

module.exports = router;
