const mongoose = require("mongoose");

const dailySnapshotSchema = new mongoose.Schema(
  {
    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    date: {
      type: String,
      required: true,
    },

    revenue: {
      type: Number,
      default: 0,
    },

    cogs: {
      type: Number,
      default: 0,
    },

    grossProfit: {
      type: Number,
      default: 0,
    },

    netProfit: {
      type: Number,
      default: 0,
    },

    totalSales: {
      type: Number,
      default: 0,
    },

    totalSalaries: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

dailySnapshotSchema.index({ adminId: 1, date: 1 }, { unique: true });

module.exports = mongoose.model("DailySnapshot", dailySnapshotSchema);
