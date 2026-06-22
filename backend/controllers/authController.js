const User = require("../models/User");
const bcrypt = require("bcryptjs");
const generateToken = require("../utils/generateToken");

// Register User
const registerUser = async (req, res) => {
  try {
    const { name, phone, password, role } = req.body;

    const allowedRoles = ["admin", "distributor"];
    if (!role || !allowedRoles.includes(role)) {
      return res
        .status(400)
        .json({ message: "Role must be admin or distributor" });
    }
    
    const cleanPhone = phone?.replace(/\D/g, "");
    if (!cleanPhone || cleanPhone.length !== 10) {
      return res
        .status(400)
        .json({ message: "Enter a valid 10-digit phone number" });
    }

    const userExists = await User.findOne({ phone });

    if (userExists) {
      return res.status(400).json({
        message: "Phone number already registered",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      name,
      phone: cleanPhone, // store the clean digits
      password: hashedPassword,
      role,
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      phone: user.phone,
      role: user.role,
      token: generateToken(user._id),
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Login User
const loginUser = async (req, res) => {
  try {
    const { phone, password } = req.body;

    const user = await User.findOne({ phone });

    if (!user) {
      return res.status(401).json({
        message: "Invalid phone or password",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid phone or password",
      });
    }

    const staffRoles = ["staff", "cashier", "inventory_staff"];
    if (staffRoles.includes(user.role)) {
      await User.findByIdAndUpdate(user._id, { $set: { status: "Active" } });
    }

    const userData = {
      _id: user._id,
      name: user.name,
      phone: user.phone,
      role: user.role,
      token: generateToken(user._id),
    };

    res.status(200).json(userData);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get current logged-in user (protected)
const getMe = async (req, res) => {
  try {
    const user = req.user;
    res.status(200).json({
      _id: user._id,
      name: user.name,
      phone: user.phone,
      role: user.role,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Change password (protected)
const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res
        .status(400)
        .json({ message: "Current and new passwords are required" });
    }

    const user = await User.findById(req.user._id);
    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Logout User (protected) — marks staff as Inactive
const logoutUser = async (req, res) => {
  try {
    const staffRoles = ["staff", "cashier", "inventory_staff"];
    if (staffRoles.includes(req.user.role)) {
      await User.findByIdAndUpdate(req.user._id, {
        $set: { status: "Inactive" },
      });
    }
    res.status(200).json({ message: "Logged out" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe,
  changePassword,
  logoutUser,
};
