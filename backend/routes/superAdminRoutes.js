const express = require("express");

const router = express.Router();

const {
  getOverview,
  getUsers,
  getPharmacies,
  createPharmacy,
  getPendingApprovals,
  getRoleOverview,
} = require("../controllers/superAdminController");

router.get("/overview", getOverview);
router.get("/users", getUsers);
router.get("/pharmacies", getPharmacies);
router.post("/pharmacies", createPharmacy);
router.get("/approvals", getPendingApprovals);
router.get("/roles", getRoleOverview);

module.exports = router;
