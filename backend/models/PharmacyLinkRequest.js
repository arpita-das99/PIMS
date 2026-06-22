const mongoose = require("mongoose");

// Represents a request from an admin (pharmacy) to link with a registered distributor user
const pharmacyLinkRequestSchema = new mongoose.Schema(
  {
    // The admin user who sent the request (pharmacy)
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // Name of the pharmacy/admin
    pharmacyName: {
      type: String,
      required: true,
    },
    // The distributor USER account being requested to link
    distributorUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // The Distributor profile document to link (optional, created on accept if not exists)
    distributorProfileId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Distributor",
      default: null,
    },
    status: {
      type: String,
      enum: ["Pending", "Accepted", "Rejected"],
      default: "Pending",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("PharmacyLinkRequest", pharmacyLinkRequestSchema);
