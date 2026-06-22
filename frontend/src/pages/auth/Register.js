import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./Auth.css";
import { ArrowLeft, Check } from "lucide-react";
import { toast } from "sonner";

const Register = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    role: "",
    name: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };
  const handleRegister = async (e) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    try {
      await api.post("/auth/register", {
        name: formData.name,
        phone: formData.phone,
        password: formData.password,
        role: formData.role,
      });

      toast.success("Registration successful");

      navigate("/login");
    } catch (error) {
      toast.error(error.response?.data?.message || "Registration failed");
    }
  };
  return (
    <div className="auth-page">
      {/* LEFT PANEL */}
      <div className="auth-left">
        <div className="auth-left-glow-top" />
        <Link to="/" className="auth-back">
          <ArrowLeft size={16} /> Back to Home
        </Link>

        <p className="auth-brand-name">PIMS</p>
        <p className="auth-brand-sub">AI-powered Pharmacy Management</p>

        <div className="auth-illo">
          <svg
            viewBox="0 0 420 360"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Concentric System Rings */}
            <circle
              cx="210"
              cy="180"
              r="140"
              stroke="rgba(255,255,255,0.04)"
              strokeWidth="1"
            />
            <circle
              cx="210"
              cy="180"
              r="100"
              stroke="rgba(255,255,255,0.06)"
              strokeWidth="1"
            />
            <circle
              cx="210"
              cy="180"
              r="60"
              stroke="rgba(255,255,255,0.09)"
              strokeWidth="1"
            />

            {/* Core Medical Node Container (Clinical Teal Accent) */}
            <rect
              x="192"
              y="136"
              width="36"
              height="88"
              rx="8"
              fill="rgba(255,255,255,0.08)"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1.5"
            />
            <rect
              x="166"
              y="162"
              width="88"
              height="36"
              rx="8"
              fill="rgba(255,255,255,0.08)"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth="1.5"
            />
            <rect
              x="198"
              y="142"
              width="24"
              height="76"
              rx="4"
              fill="rgba(13, 148, 136, 0.45)"
            />
            <rect
              x="172"
              y="168"
              width="76"
              height="24"
              rx="4"
              fill="rgba(13, 148, 136, 0.45)"
            />

            {/* Top-Left Peripheral Node Node — Operations Emerald */}
            <rect
              x="28"
              y="68"
              width="108"
              height="68"
              rx="12"
              fill="rgba(255,255,255,0.06)"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
            <rect
              x="42"
              y="84"
              width="48"
              height="7"
              rx="3"
              fill="rgba(255,255,255,0.2)"
            />
            <rect
              x="42"
              y="97"
              width="72"
              height="12"
              rx="4"
              fill="rgba(255,255,255,0.35)"
            />
            <rect
              x="42"
              y="116"
              width="36"
              height="7"
              rx="3"
              fill="rgba(16, 185, 129, 0.65)"
            />

            {/* Top-Right Peripheral Node — Logistics Indigo (Replaced Yellow) */}
            <rect
              x="284"
              y="68"
              width="108"
              height="68"
              rx="12"
              fill="rgba(255,255,255,0.06)"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
            <rect
              x="298"
              y="84"
              width="48"
              height="7"
              rx="3"
              fill="rgba(255,255,255,0.2)"
            />
            <rect
              x="298"
              y="97"
              width="72"
              height="12"
              rx="4"
              fill="rgba(255,255,255,0.35)"
            />
            <rect
              x="298"
              y="116"
              width="36"
              height="7"
              rx="3"
              fill="rgba(99, 102, 241, 0.7)"
            />

            {/* Bottom-Left Peripheral Node — Deep Clinical Teal */}
            <rect
              x="28"
              y="224"
              width="108"
              height="68"
              rx="12"
              fill="rgba(255,255,255,0.06)"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
            <rect
              x="42"
              y="240"
              width="48"
              height="7"
              rx="3"
              fill="rgba(255,255,255,0.2)"
            />
            <rect
              x="42"
              y="253"
              width="72"
              height="12"
              rx="4"
              fill="rgba(255,255,255,0.35)"
            />
            <rect
              x="42"
              y="272"
              width="36"
              height="7"
              rx="3"
              fill="rgba(13, 148, 136, 0.7)"
            />

            {/* Bottom-Right Peripheral Node — Coordinated System Secondary Indigo */}
            <rect
              x="284"
              y="224"
              width="108"
              height="68"
              rx="12"
              fill="rgba(255,255,255,0.06)"
              stroke="rgba(255,255,255,0.12)"
              strokeWidth="1"
            />
            <rect
              x="298"
              y="240"
              width="48"
              height="7"
              rx="3"
              fill="rgba(255,255,255,0.2)"
            />
            <rect
              x="298"
              y="253"
              width="72"
              height="12"
              rx="4"
              fill="rgba(255,255,255,0.35)"
            />
            <rect
              x="298"
              y="272"
              width="36"
              height="7"
              rx="3"
              fill="rgba(99, 102, 241, 0.5)"
            />

            {/* Data Pipeline Sync Paths */}
            <line
              x1="136"
              y1="102"
              x2="192"
              y2="158"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
              strokeDasharray="5 4"
            />
            <line
              x1="284"
              y1="102"
              x2="228"
              y2="158"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
              strokeDasharray="5 4"
            />
            <line
              x1="136"
              y1="258"
              x2="192"
              y2="210"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
              strokeDasharray="5 4"
            />
            <line
              x1="284"
              y1="258"
              x2="228"
              y2="210"
              stroke="rgba(255,255,255,0.08)"
              strokeWidth="1"
              strokeDasharray="5 4"
            />
          </svg>
        </div>

        <ul className="auth-features">
          <li>
            <Check size={16} /> Set up your pharmacy in minutes
          </li>
          <li>
            <Check size={16} /> Invite staff with role-based access
          </li>
          <li>
            <Check size={16} /> Start tracking inventory from day one
          </li>
        </ul>
      </div>

      {/* RIGHT PANEL */}
      <div className="auth-right">
        <div className="auth-card">
          <span className="auth-eyebrow">Get started</span>
          <h1 className="auth-title">Create your account</h1>
          <p className="auth-sub">Register your pharmacy on PIMS in minutes</p>

          <form className="auth-form" onSubmit={handleRegister}>
            <div className="auth-field">
              <label className="auth-label">Register As</label>
              <select
                className="auth-input"
                name="role"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="">Select your role</option>
                <option value="admin">Admin (Pharmacist)</option>
                <option value="distributor">Distributor / Wholesaler</option>
              </select>
            </div>
            <div className="auth-field">
              <label className="auth-label">Pharmacy / Business Name</label>
              <input
                className="auth-input"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your pharmacy or business name"
              />
            </div>
            <div className="auth-field">
              <label className="auth-label">Phone Number</label>
              <input
                className="auth-input"
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
              />
            </div>
            <div className="auth-row">
              <div className="auth-field">
                <label className="auth-label">Password</label>
                <input
                  className="auth-input"
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                />
              </div>
              <div className="auth-field">
                <label className="auth-label">Confirm Password</label>
                <input
                  className="auth-input"
                  type="password"
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm password"
                />
              </div>
            </div>
            <button type="submit" className="auth-btn">
              Create Account
            </button>
          </form>

          <p className="auth-switch">
            Already have an account?{" "}
            <Link to="/login" className="auth-switch-link">
              Sign in here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;
