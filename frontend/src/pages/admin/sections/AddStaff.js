import React, { useState } from "react";
import { createStaff } from "../../../services/staffService";
import { toast } from "sonner";
import {
  UserPlus,
  User,
  Mail,
  Phone,
  Shield,
  Lock,
  Briefcase,
  IndianRupee,
  AlertCircle,
} from "lucide-react";

import "../../../components/ui/FormStyles.css";
import "./AddStaff.css";

const INITIAL_FORM = {
  fullName: "",
  email: "",
  phone: "",
  role: "",
  username: "",
  password: "",
  salary: "",
};

// Validates a single field and returns an error string ("" means valid).
const validateField = (name, value) => {
  const v = typeof value === "string" ? value.trim() : value;

  switch (name) {
    case "fullName":
      if (!v) return "Full name is required";
      if (v.length < 2) return "Full name must be at least 2 characters";
      return "";

    case "email":
      if (!v) return "Email address is required";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v))
        return "Enter a valid email address";
      return "";

    case "phone":
      if (!v) return "Phone number is required";
      if (!/^\d{10}$/.test(v)) return "Enter a valid 10-digit phone number";
      return "";

    case "role":
      if (!v) return "Please select a staff role";
      return "";

    case "username":
      if (!v) return "Username is required";
      if (v.length < 3) return "Username must be at least 3 characters";
      return "";

    case "password":
      if (!v) return "Password is required";
      if (v.length < 6) return "Password must be at least 6 characters";
      return "";

    case "salary":
      if (v === "" || v === null || v === undefined)
        return "Monthly salary is required";
      if (isNaN(Number(v))) return "Salary must be a number";
      if (Number(v) < 0) return "Salary cannot be negative";
      return "";

    default:
      return "";
  }
};

const AddStaff = () => {
  const [formData, setFormData] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    // Block negative values on the salary field at the source.
    if (name === "salary" && value !== "" && Number(value) < 0) return;

    setFormData((prev) => ({ ...prev, [name]: value }));

    // Clear a field's error as soon as the user starts correcting it.
    setErrors((prev) => (prev[name] ? { ...prev, [name]: "" } : prev));
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setErrors((prev) => ({ ...prev, [name]: validateField(name, value) }));
  };

  const validateAll = () => {
    const nextErrors = {};
    Object.keys(INITIAL_FORM).forEach((key) => {
      const msg = validateField(key, formData[key]);
      if (msg) nextErrors[key] = msg;
    });
    setErrors(nextErrors);
    return nextErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const nextErrors = validateAll();
    if (Object.keys(nextErrors).length > 0) {
      toast.error("Please fix the highlighted fields before submitting");
      return;
    }

    setSubmitting(true);
    try {
      await createStaff({
        ...formData,
        fullName: formData.fullName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        username: formData.username.trim(),
        salary: Number(formData.salary),
      });
      toast.success("Staff added successfully");
      setFormData(INITIAL_FORM);
      setErrors({});
    } catch (error) {
      console.error(error);
      toast.error(
        error.response?.data?.message ||
          "Unable to create staff member. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleClear = () => {
    setFormData(INITIAL_FORM);
    setErrors({});
  };

  // Small helper to render an inline field error consistently.
  const fieldError = (name) =>
    errors[name] ? (
      <p className="form-error">
        <AlertCircle size={14} />
        {errors[name]}
      </p>
    ) : null;

  const inputClass = (name) =>
    `form-input${errors[name] ? " error" : ""}`;

  return (
    <div className="add-staff">
      {/* HEADER */}
      <div className="add-staff-header">
        <div className="add-staff-header-left">
          <div className="add-staff-header-icon">
            <UserPlus size={20} />
          </div>
          <div>
            <p className="page-label">STAFF MANAGEMENT</p>
            <p className="add-staff-subtitle">
              Create and manage pharmacy staff accounts
            </p>
          </div>
        </div>
      </div>

      {/* FORM CARD */}
      <form className="add-staff-form" onSubmit={handleSubmit} noValidate>
        {/* PERSONAL INFO */}
        <div className="form-section">
          <div>
            <h3 className="form-section-title">Personal Information</h3>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Full Name <span className="required">*</span>
              </label>
              <div className="form-input-wrapper">
                <User size={18} className="form-field-icon" />
                <input
                  type="text"
                  name="fullName"
                  value={formData.fullName}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Enter full name"
                  className={inputClass("fullName")}
                />
              </div>
              {fieldError("fullName")}
            </div>

            <div className="form-group">
              <label className="form-label">
                Email Address <span className="required">*</span>
              </label>
              <div className="form-input-wrapper">
                <Mail size={18} className="form-field-icon" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Enter email address"
                  className={inputClass("email")}
                />
              </div>
              {fieldError("email")}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Phone Number <span className="required">*</span>
              </label>
              <div className="form-input-wrapper">
                <Phone size={18} className="form-field-icon" />
                <input
                  type="text"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Enter 10-digit phone number"
                  className={inputClass("phone")}
                />
              </div>
              {fieldError("phone")}
            </div>

            <div className="form-group">
              <label className="form-label">
                Staff Role <span className="required">*</span>
              </label>
              <div className="form-input-wrapper">
                <Briefcase size={18} className="form-field-icon" />
                <select
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  className={`form-select${errors.role ? " error" : ""}`}
                >
                  <option value="">Select role</option>
                  <option value="cashier">Cashier</option>
                  <option value="inventory_staff">Inventory Staff</option>
                </select>
              </div>
              {fieldError("role")}
            </div>
          </div>
        </div>

        {/* SECURITY */}
        <div className="form-section">
          <div>
            <h3 className="form-section-title">Security Settings</h3>
            <p className="form-section-subtitle">
              Configure login credentials and permissions
            </p>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Username <span className="required">*</span>
              </label>
              <div className="form-input-wrapper">
                <Shield size={18} className="form-field-icon" />
                <input
                  type="text"
                  name="username"
                  value={formData.username}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Create username"
                  className={inputClass("username")}
                />
              </div>
              {fieldError("username")}
            </div>

            <div className="form-group">
              <label className="form-label">
                Password <span className="required">*</span>
              </label>
              <div className="form-input-wrapper">
                <Lock size={18} className="form-field-icon" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  placeholder="Create password"
                  className={inputClass("password")}
                />
              </div>
              {fieldError("password")}
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">
                Monthly Salary (₹) <span className="required">*</span>
              </label>
              <div className="form-input-wrapper">
                <IndianRupee size={18} className="form-field-icon" />
                <input
                  type="number"
                  name="salary"
                  min="1"
                  step="any"
                  value={formData.salary}
                  onChange={handleChange}
                  onBlur={handleBlur}
                  onWheel={(e) => e.target.blur()}
                  onKeyDown={(e) => {
                    // Prevent typing a minus sign / exponent in the salary field.
                    if (e.key === "-" || e.key === "e" || e.key === "E") {
                      e.preventDefault();
                    }
                  }}
                  placeholder="Enter monthly salary"
                  className={inputClass("salary")}
                />
              </div>
              {fieldError("salary")}
            </div>
          </div>
        </div>

        {/* ACTIONS */}
        <div className="form-actions">
          <button
            type="button"
            className="form-btn-cancel"
            onClick={handleClear}
            disabled={submitting}
          >
            Clear
          </button>

          <button
            type="submit"
            className="form-btn-submit"
            disabled={submitting}
          >
            {submitting ? "Adding..." : "Add Staff Member"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddStaff;
