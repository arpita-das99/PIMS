const express = require("express")
const router = express.Router()
const { protect } = require("../middleware/authMiddleware")

const {
  registerUser,
  loginUser,
  getMe,
  changePassword,
  logoutUser,
} = require("../controllers/authController")

router.post("/register", registerUser)
router.post("/login", loginUser)
router.get("/me", protect, getMe)
router.put("/change-password", protect, changePassword)
router.post("/logout", protect, logoutUser)

module.exports = router
