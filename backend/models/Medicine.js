const mongoose = require("mongoose");

const medicineSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
    },

    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    category: {
      type: String,
      required: true,
    },

    batch: {
      type: String,
      required: true,
    },

    stock: {
      type: Number,
      default: 0,
    },

    price: {
      type: Number,
      default: 0,
    },

    costPrice: {
      type: Number,
      default: 0,
    },

    expiry: {
      type: Date,
      required: true,
    },

    supplier: {
      type: String,
      required: true,
    },

    status: {
      type: String,
      default: "In Stock",
    },
  },
  {
    timestamps: true,
  },
);

// Unique medicine name per pharmacy admin
medicineSchema.index({ name: 1, adminId: 1 }, { unique: true });

module.exports = mongoose.model("Medicine", medicineSchema);
