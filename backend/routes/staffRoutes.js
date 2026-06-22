const express = require("express");
const router = express.Router();
const { createStaff, getAllStaff, updateStaff, deleteStaff } = require("../controllers/staffController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, createStaff);
router.get("/", protect, getAllStaff);
router.put("/:id", protect, updateStaff);
router.delete("/:id", protect, deleteStaff);

module.exports = router;
