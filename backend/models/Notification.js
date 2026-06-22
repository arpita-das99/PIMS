const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    pharmacyId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      enum: ["restock", "alert", "info", "general", "pharmacy_request", "order_request", "expiry", "low_stock"],
      default: "general",
    },
    senderName: {
      type: String,
      default: "Staff Member",
    },
    // NEW: which role this notification is FOR (admin, distributor, staff)
    targetRole: {
      type: String,
      enum: ["admin", "distributor", "staff", "all"],
      default: "admin",
    },
    // NEW: sender role
    senderRole: {
      type: String,
      enum: ["admin", "staff", "distributor", "system"],
      default: "staff",
    },
    read: {
      type: Boolean,
      default: false,
    },
    relatedId: {
      type: mongoose.Schema.Types.ObjectId,
      default: null,
    },
    // For distributor-targeted notifications: the specific distributor user this is for
    recipientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Notification", notificationSchema);
