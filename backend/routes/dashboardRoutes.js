const express = require("express");
const router = express.Router();
const { getDashboardStats, getAIPayload } = require("../controllers/dashboardController");
const { protect } = require("../middleware/authMiddleware");

router.get("/stats", protect, getDashboardStats);
router.get("/ai-payload", protect, getAIPayload);

module.exports = router;
