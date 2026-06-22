const express = require("express");
const router = express.Router();
const { createMedicine, getMedicines, updateMedicine, deleteMedicine } = require("../controllers/inventoryController");
const { protect } = require("../middleware/authMiddleware");

router.post("/", protect, createMedicine);
router.get("/", protect, getMedicines);
router.put("/:id", protect, updateMedicine);
router.delete("/:id", protect, deleteMedicine);

module.exports = router;
