const mongoose = require("mongoose");

const stockHistorySchema = new mongoose.Schema(
  {
    medicine: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Medicine",
      required: true,
    },

    type: {
      type: String,
      enum: ["Stock In", "Stock Out", "Sold", "Adjustment"],
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    by: {
      type: String,
      default: "System",
    },

    batch: {
      type: String,
      default: "",
    },

    note: {
      type: String,
      default: "",
    },

    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model(
  "StockHistory",
  stockHistorySchema
);