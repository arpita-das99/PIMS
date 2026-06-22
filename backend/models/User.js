const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
{
  name: {
    type: String,
    required: true
  },

  username: {
    type: String,
    unique: true,
    sparse: true
  },

  email: {
    type: String,
    unique: true,
    sparse: true
  },

  phone: {
    type: String,
    required: true,
    unique: true
  },

  password: {
    type: String,
    required: true
  },

  role: {
    type: String,
    enum: [
      "admin",
      "staff",
      "cashier",
      "inventory_staff",
      "distributor"
    ],
    default: "staff"
  },

  shift: {
    type: String,
    enum: ["Morning", "Evening", "Night"],
    default: "Morning"
  },

  salary: {
    type: Number,
    default: 0,
  },

  status: {
    type: String,
    enum: ["Active", "Inactive"],
    default: "Active"
  },

  location: {
    type: String,
    default: ""
  },

  licenseNumber: {
    type: String,
    default: ""
  },

  // Links a distributor-role user to a Distributor profile document
  linkedDistributorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Distributor",
    default: null
  },

  // For staff/cashier/inventory_staff: the admin who created them
  adminId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null
  }
},
{
  timestamps: true
});

module.exports = mongoose.model("User", userSchema);
