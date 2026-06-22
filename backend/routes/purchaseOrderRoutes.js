const express = require("express");
const router = express.Router();
const {
  createOrder,
  getOrders,
  updateOrder,
  updateDeliveryTracking,
  deleteOrder,
} = require("../controllers/purchaseOrderController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, createOrder);
router.get("/", protect, getOrders);
router.put("/:id", protect, updateOrder);
router.patch("/:id", protect, updateOrder);          // alias for status/payment updates
router.patch("/:id/tracking", protect, updateDeliveryTracking); // delivery tracking
router.delete("/:id", protect, deleteOrder);

module.exports = router;
