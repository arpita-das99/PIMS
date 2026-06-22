const mongoose = require("mongoose");

const distributorSchema =
  new mongoose.Schema(
    {
      company: {
        type: String,
        required: true,
      },

      contact: {
        type: String,
        required: true,
      },

      email: {
        type: String,
        required: true,
      },

      phone: {
        type: String,
        required: true,
      },

      location: {
        type: String,
        default: "",
      },

      licenseNumber: {
        type: String,
        default: "",
      },

      medicines: {
        type: Number,
        default: 0,
      },

      status: {
        type: String,
        enum: ["Active", "Inactive"],
        default: "Active",
      },

      joined: {
        type: Date,
        default: Date.now,
      },

      // The pharmacy admin this distributor belongs to
      adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },

      // The distributor USER account this profile represents.
      // This is the durable, deterministic link between a pharmacy's
      // distributor profile and the distributor's login account. It is
      // set when a link request is accepted and self-healed whenever an
      // order or invoice is successfully resolved to a distributor user.
      linkedUserId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null,
      },
    },
    {
      timestamps: true,
    }
  );

module.exports =
  mongoose.model(
    "Distributor",
    distributorSchema
  );