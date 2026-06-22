const express = require("express");
const router = express.Router();
const {
  createInvoice,
  getInvoices,
  getInvoice,
  updatePaymentStatus,
  deleteInvoice,
  getInvoiceSummary,
} = require("../controllers/invoiceController");
const { protect } = require("../middleware/authMiddleware");

router.get("/summary", protect, getInvoiceSummary);
router.post("/", protect, createInvoice);
router.get("/", protect, getInvoices);
router.get("/:id", protect, getInvoice);
router.patch("/:id/payment", protect, updatePaymentStatus);
router.delete("/:id", protect, deleteInvoice);

module.exports = router;
