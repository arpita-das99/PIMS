const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema(
  {
    invoiceId: {
      type: String,
      required: true,
      unique: true,
    },
    order: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PurchaseOrder",
    },
    // Pharmacy / customer billed
    pharmacyName: {
      type: String,
      required: true,
    },
    pharmacyContact: {
      type: String,
      default: "",
    },
    // Distributor issuing the invoice
    distributorName: {
      type: String,
      default: "MedSupply Co.",
    },
    medicines: [
      {
        medicineName: { type: String, required: true },
        quantity: { type: Number, required: true },
        unitPrice: { type: Number, required: true },
        total: { type: Number, required: true },
      },
    ],
    subtotal: { type: Number, default: 0 },
    tax: { type: Number, default: 0 },        // GST % e.g. 18
    taxAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, default: 0 },
    paymentStatus: {
      type: String,
      enum: ["Unpaid", "Paid", "Overdue", "Partial"],
      default: "Unpaid",
    },
    dueDate: { type: Date },
    paidOn: { type: Date },
    notes: { type: String, default: "" },

    adminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // The distributor User account associated with this invoice
    distributorUserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    // The Distributor profile this invoice belongs to
    distributor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Distributor",
      default: null,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Invoice", invoiceSchema);
