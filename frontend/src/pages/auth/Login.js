import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import "./Auth.css";
import { ArrowLeft, Check } from "lucide-react";
import { toast } from "sonner";

const Login = () => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    phone: "",
    password: "",
  });
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await api.post("/auth/login", {
        phone: formData.phone,
        password: formData.password,
      });

      localStorage.setItem("token", res.data.token);
      localStorage.setItem("user", JSON.stringify(res.data));

      const role = res.data.role;
      if (role === "admin") {
        navigate("/admin");
      } else if (role === "staff" || role === "cashier" || role === "inventory_staff") {
        navigate("/staff");
      } else if (role === "distributor") {
        navigate("/distributor");
      } else if (role === "superadmin") {
        navigate("/superadmin");
      } else {
        navigate("/");
      }
    } catch (error) {
      toast.error(error.response?.data?.message || "Invalid phone or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-left-glow-top" />
        <Link to="/" className="auth-back">
          <ArrowLeft size={16} /> Back to Home
        </Link>
        <p className="auth-brand-name">PIMS</p>
        <p className="auth-brand-sub">AI-powered Pharmacy Management</p>
        <div className="auth-illo">
          <svg viewBox="0 0 420 360" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="40" y="50" width="340" height="240" rx="16" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
            <rect x="40" y="50" width="340" height="38" rx="16" fill="rgba(255,255,255,0.05)" />
            <rect x="40" y="72" width="340" height="16" fill="rgba(255,255,255,0.05)" />
            <circle cx="62" cy="69" r="5" fill="#ff5f57" />
            <circle cx="78" cy="69" r="5" fill="#febc2e" />
            <circle cx="94" cy="69" r="5" fill="#28c840" />
            <rect x="48" y="96" width="48" height="186" rx="8" fill="rgba(255,255,255,0.04)" />
            <rect x="56" y="108" width="32" height="8" rx="4" fill="rgba(13, 148, 136, 0.5)" />
            <rect x="56" y="124" width="32" height="8" rx="4" fill="rgba(255,255,255,0.12)" />
            <rect x="56" y="140" width="32" height="8" rx="4" fill="rgba(255,255,255,0.12)" />
            <rect x="56" y="156" width="32" height="8" rx="4" fill="rgba(255,255,255,0.12)" />
            <rect x="108" y="96" width="84" height="60" rx="10" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
            <rect x="108" y="96" width="84" height="3" rx="1.5" fill="#0d9488" />
            <rect x="118" y="110" width="44" height="7" rx="3" fill="rgba(255,255,255,0.18)" />
            <rect x="118" y="124" width="56" height="14" rx="4" fill="rgba(255,255,255,0.3)" />
            <rect x="202" y="96" width="84" height="60" rx="10" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
            <rect x="202" y="96" width="84" height="3" rx="1.5" fill="#10b981" />
            <rect x="212" y="110" width="44" height="7" rx="3" fill="rgba(255,255,255,0.18)" />
            <rect x="212" y="124" width="56" height="14" rx="4" fill="rgba(255,255,255,0.3)" />
            <rect x="296" y="96" width="76" height="60" rx="10" fill="rgba(255,255,255,0.06)" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
            <rect x="296" y="96" width="76" height="3" rx="1.5" fill="#6366f1" />
            <rect x="306" y="110" width="40" height="7" rx="3" fill="rgba(255,255,255,0.18)" />
            <rect x="306" y="124" width="52" height="14" rx="4" fill="rgba(255,255,255,0.3)" />
            <rect x="108" y="168" width="264" height="100" rx="10" fill="rgba(255,255,255,0.04)" stroke="rgba(255,255,255,0.08)" strokeWidth="1" />
            <rect x="122" y="234" width="20" height="26" rx="3" fill="rgba(13, 148, 136, 0.4)" />
            <rect x="150" y="218" width="20" height="42" rx="3" fill="rgba(13, 148, 136, 0.55)" />
            <rect x="178" y="225" width="20" height="35" rx="3" fill="rgba(13, 148, 136, 0.4)" />
            <rect x="206" y="208" width="20" height="52" rx="3" fill="rgba(13, 148, 136, 0.7)" />
            <rect x="234" y="220" width="20" height="40" rx="3" fill="rgba(13, 148, 136, 0.45)" />
            <rect x="262" y="212" width="20" height="48" rx="3" fill="rgba(13, 148, 136, 0.6)" />
            <rect x="290" y="228" width="20" height="32" rx="3" fill="rgba(13, 148, 136, 0.4)" />
          </svg>
        </div>
        <ul className="auth-features">
          <li><Check size={16} /> Real-time inventory tracking</li>
          <li><Check size={16} /> AI-powered reorder alerts</li>
          <li><Check size={16} /> Role-based access control</li>
        </ul>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <span className="auth-eyebrow">Welcome back</span>
          <h1 className="auth-title">Sign in to your account</h1>
          <p className="auth-sub">Enter your credentials to access your dashboard</p>

          <form className="auth-form" onSubmit={handleLogin}>
            <div className="auth-field">
              <label className="auth-label">Phone Number</label>
              <input
                className="auth-input"
                type="text"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                required
              />
            </div>
            <div className="auth-field">
              <label className="auth-label">Password</label>
              <input
                className="auth-input"
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
              />
            </div>
            <button type="submit" className="auth-btn" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </button>
          </form>

          <p className="auth-switch">
            Don't have an account?{" "}
            <Link to="/register" className="auth-switch-link">Create one here</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Login;
