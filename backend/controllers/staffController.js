const User = require("../models/User");
const bcrypt = require("bcryptjs");
const getAdminId = require("../utils/getAdminId");

exports.createStaff = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) {
      return res.status(403).json({ message: "Not authorized to create staff" });
    }

    const { fullName, email, phone, role, username, password, shift, location, licenseNumber, salary } = req.body;

    // Server-side validation — the client validates too, but never trust the
    // client alone. All staff fields are required, role must be a valid choice,
    // and salary must be a non-negative number.
    const allowedRoles = ["cashier", "inventory_staff"];
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!fullName || !String(fullName).trim()) {
      return res.status(400).json({ message: "Full name is required" });
    }
    if (!email || !emailRegex.test(String(email).trim())) {
      return res.status(400).json({ message: "A valid email address is required" });
    }
    if (!phone || !/^\d{10}$/.test(String(phone).trim())) {
      return res.status(400).json({ message: "A valid 10-digit phone number is required" });
    }
    if (!role || !allowedRoles.includes(role)) {
      return res.status(400).json({ message: "Please select a valid staff role" });
    }
    if (!username || !String(username).trim()) {
      return res.status(400).json({ message: "Username is required" });
    }
    if (!password || String(password).length < 6) {
      return res.status(400).json({ message: "Password must be at least 6 characters" });
    }
    if (salary === undefined || salary === null || salary === "" || isNaN(Number(salary))) {
      return res.status(400).json({ message: "Monthly salary is required" });
    }
    if (Number(salary) < 0) {
      return res.status(400).json({ message: "Salary cannot be negative" });
    }

    // Phone is globally unique in the User model — check across all users,
    // not just this admin's staff, so we return a clean 400 instead of a
    // raw Mongo duplicate-key 500.
    const orConditions = [];
    if (phone) orConditions.push({ phone });
    if (email) orConditions.push({ email });
    if (username) orConditions.push({ username });

    if (orConditions.length > 0) {
      const existingUser = await User.findOne({ $or: orConditions });
      if (existingUser) {
        if (existingUser.phone === phone) {
          return res.status(400).json({ message: "Phone number already registered" });
        }
        if (existingUser.email && existingUser.email === email) {
          return res.status(400).json({ message: "Email already registered" });
        }
        if (existingUser.username && existingUser.username === username) {
          return res.status(400).json({ message: "Username already taken" });
        }
        return res.status(400).json({ message: "Staff already exists" });
      }
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const staff = await User.create({
      name: fullName,
      email: email || undefined,
      phone,
      username: username || undefined,
      password: hashedPassword,
      role: role || "staff",
      shift: shift || "Morning",
      salary: Number(salary) || 0,
      location: location || "",
      licenseNumber: licenseNumber || "",
      adminId,
    });

    res.status(201).json({
      _id: staff._id,
      name: staff.name,
      email: staff.email,
      phone: staff.phone,
      username: staff.username,
      role: staff.role,
      shift: staff.shift,
      salary: staff.salary,
      status: staff.status,
      location: staff.location,
      licenseNumber: staff.licenseNumber,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getAllStaff = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    if (!adminId) return res.status(403).json({ message: "Not authorized" });

    const staff = await User.find({
      role: { $in: ["staff", "cashier", "inventory_staff"] },
      adminId,
    }).select("-password");

    res.json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteStaff = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    const staff = await User.findOne({ _id: req.params.id, adminId });
    if (!staff) return res.status(404).json({ message: "Staff not found" });

    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Staff Deleted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateStaff = async (req, res) => {
  try {
    const adminId = getAdminId(req.user);
    const existing = await User.findOne({ _id: req.params.id, adminId });
    if (!existing) return res.status(404).json({ message: "Staff not found" });

    const updateData = { ...req.body };
    delete updateData.password;
    delete updateData.adminId;

    if (updateData.email === "") updateData.email = undefined;
    if (updateData.username === "") updateData.username = undefined;
    if (updateData.salary !== undefined && updateData.salary !== "") {
      updateData.salary = Number(updateData.salary);
    } else if (updateData.salary === "") {
      delete updateData.salary;
    }

    const staff = await User.findByIdAndUpdate(req.params.id, updateData, {
      returnDocument: "after",
    }).select("-password");

    res.status(200).json(staff);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
