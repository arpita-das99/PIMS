const express = require("express");
const router = express.Router();
const {
  createDistributor,
  getDistributors,
  updateDistributor,
  deleteDistributor,
  getRegisteredDistributorUsers,
  sendLinkRequest,
  getLinkRequests,
  respondToLinkRequest,
} = require("../controllers/distributorController");
const { protect } = require("../middleware/authMiddleware");

// ── Specific routes BEFORE wildcard /:id routes ──

// Registered distributor users (for admin link dropdown)
router.get("/registered-users", protect, getRegisteredDistributorUsers);

// Pharmacy ↔ Distributor linking
router.post("/link-request", protect, sendLinkRequest);
router.get("/link-requests", protect, getLinkRequests);
router.patch("/link-request/:id", protect, respondToLinkRequest);

// Distributor profile CRUD
router.post("/", protect, createDistributor);
router.get("/", protect, getDistributors);
router.put("/:id", protect, updateDistributor);
router.delete("/:id", protect, deleteDistributor);

module.exports = router;
