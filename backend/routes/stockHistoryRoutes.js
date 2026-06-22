const express = require("express");
const router = express.Router();
const { createLog, getLogs } = require("../controllers/stockHistoryController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, createLog);
router.get("/", protect, getLogs);

module.exports = router;
