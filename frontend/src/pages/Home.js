import React from "react";
import { Link } from "react-router-dom";
import "./Home.css";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import dashboardScreenshot from "../assets/dash.png";
import {
  ClipboardList,
  Truck,
  Sparkles,
  Activity,
  TrendingUp,
  Users,
  Shield,
  Clock,
  UserStar,
} from "lucide-react";

const Home = () => {
  return (
    <div className="wrapper">
      <Navbar />

      {/* HERO */}
      <section id="home" className="hero">
        <div className="hero-glow" />
        <div className="hero-grid-overlay" />
        <div className="hero-inner">
          <div className="hero-content">
            <span className="hero-badge">
              <span className="hero-badge-dot" />
              AI-Powered Platform
            </span>
            <h1 className="hero-title">
              Your pharmacy,
              <br />
              <span className="hero-title-gradient">
                finally under control.
              </span>
            </h1>
            <p className="hero-subtitle">
              Track inventory, prevent expiry losses, manage suppliers, and
              monitor pharmacy operations through one unified intelligent
              platform.
            </p>
            <div className="hero-actions">
              <Link to="/register" className="btn-primary">
                Start Managing Inventory
              </Link>
              <a href="#features" className="btn-ghost">
                Explore Platform
              </a>
            </div>
          </div>
          <div className="hero-visual">
            <div className="floating-data-card inventory-card">
              <span className="data-label">ACTIVE INVENTORY</span>
              <div className="data-metric">
              <span className="data-value">1,284</span>
              </div>
              <p className="data-change">↑ 9.1% this month</p>
            </div>

            <div className="floating-data-card expiry-card">
              <span className="data-label">EXPIRY ALERTS</span>
              <div className="data-metric">
                <span className="alert-dot"></span>
                <span className="data-value">12 items</span>
              </div>
              <p className="data-warning">Need attention soon</p>
            </div>
            <div className="dashboard-screenshot-wrap">
              <div className="browser-header">
                <div className="browser-dots">
                  <span className="dot dot-red" />
                  <span className="dot dot-yellow" />
                  <span className="dot dot-green" />
                </div>
                <div className="browser-url">app.pims.io</div>
              </div>
              <img
                src={dashboardScreenshot}
                alt="PIMS Dashboard Preview"
                className="dashboard-screenshot-img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* PORTALS */}
      <section className="portals" id="portals">
        <div className="section-inner">
          <div className="section-header">
            <p className="section-label">Quick Access</p>
            <h2 className="section-title">Choose your portal</h2>
            <p className="section-subtitle">
              Each role gets a tailored dashboard built for their workflow.
            </p>
          </div>
          <div className="portals-grid">
            <div className="portal-card portal-card-blue">
              <div className="portal-icon-wrap portal-icon-blue">
                <UserStar size={22} />
              </div>
              <h3 className="portal-role">Admin</h3>
              <p className="portal-desc">
                Full control over inventory, staff, reports, and system
                configuration.
              </p>
              <Link to="/login" className="portal-btn">
                Enter Portal
              </Link>
            </div>
            <div className="portal-card portal-card-green">
              <div className="portal-icon-wrap portal-icon-green">
                <ClipboardList size={22} />
              </div>
              <h3 className="portal-role">Staff</h3>
              <p className="portal-desc">
                Manage daily dispensing, update stock levels, and handle
                customer orders.
              </p>
              <Link to="/login" className="portal-btn">
                Enter Portal
              </Link>
            </div>
            <div className="portal-card portal-card-amber">
              <div className="portal-icon-wrap portal-icon-amber">
                <Truck size={22} />
              </div>
              <h3 className="portal-role">Distributor</h3>
              <p className="portal-desc">
                View purchase orders, update delivery status, and manage supply
                schedules.
              </p>
              <Link to="/login" className="portal-btn">
                Enter Portal
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section id="features" className="features">
        <div className="section-inner">
          <div className="section-header">
            <p className="section-label">Features</p>
            <h2 className="section-title">Everything your pharmacy needs</h2>
            <p className="section-subtitle">
              One platform to manage your entire operation — from stock to
              profit.
            </p>
          </div>
          <div className="features-grid">
            <div className="feature-card feature-wide">
              <div className="feature-icon-wrap">
                <Sparkles size={24} />
              </div>
              <h3 className="feature-title">AI-Powered Forecasting</h3>
              <p className="feature-desc">
                Stop guessing. Our AI predicts demand based on historical data,
                seasonality, and local trends to ensure you never run out of
                fast-moving stock.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrap">
                <Activity size={24} />
              </div>
              <h3 className="feature-title">Live Inventory Sync</h3>
              <p className="feature-desc">
                Real-time tracking across all branches. Automatically syncs with
                sales to keep stock levels 100% accurate without manual
                counting.
              </p>
            </div>
            <div className="feature-card feature-tall">
              <div className="feature-icon-wrap">
                <Users size={24} />
              </div>
              <h3 className="feature-title">Integrated Supplier Network</h3>
              <p className="feature-desc">
                Connect directly with major distributors. Send purchase orders
                when stock drops below threshold from a single portal.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrap">
                <Clock size={24} />
              </div>
              <h3 className="feature-title">Expiry Waste Prevention</h3>
              <p className="feature-desc">
                Automated FEFO (First Expire, First Out) alerts. Get notified 90
                days before items expire so you can rotate or return stock in
                time.
              </p>
            </div>
            <div className="feature-card">
              <div className="feature-icon-wrap">
                <TrendingUp size={24} />
              </div>
              <h3 className="feature-title">Actionable Analytics</h3>
              <p className="feature-desc">
                Turn data into profit. Spot slow-moving items, track top
                margins, and optimize your purchasing strategy with clear visual
                reports.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WORKFLOW */}
      <section id="workflow" className="workflow">
        <div className="section-inner">
          <div className="section-header centered">
            <p className="section-label">Intelligent Workflow</p>
            <h2 className="section-title">Automate your daily operations</h2>
            <p className="section-subtitle">
              PIMS connects every part of your pharmacy, from the shelf to the
              supplier.
            </p>
          </div>
          <div className="workflow-diagram">
            <div className="workflow-step">
              <div className="workflow-icon">
                <Activity size={24} />
              </div>
              <h4>Track</h4>
              <p>Live inventory levels sync across branches.</p>
            </div>
            <div className="workflow-connector"></div>
            <div className="workflow-step">
              <div className="workflow-icon">
                <Sparkles size={24} />
              </div>
              <h4>Analyze</h4>
              <p>AI identifies low stock and predicts demand.</p>
            </div>
            <div className="workflow-connector"></div>
            <div className="workflow-step">
              <div className="workflow-icon">
                <Truck size={24} />
              </div>
              <h4>Order</h4>
              <p>Automated POs sent directly to distributors.</p>
            </div>
            <div className="workflow-connector"></div>
            <div className="workflow-step">
              <div className="workflow-icon">
                <TrendingUp size={24} />
              </div>
              <h4>Grow</h4>
              <p>Optimize margins and reduce stockout losses.</p>
            </div>
          </div>
        </div>
      </section>

      {/* TRUST / SECURITY */}
      <section className="trust-security">
        <div className="section-inner">
          <div className="trust-grid">
            <div className="trust-content">
              <p className="section-label">Enterprise Ready</p>
              <h2 className="section-title">Security you can trust</h2>
              <p className="section-subtitle">
                Your pharmacy data is protected by industry-leading security
                protocols. We ensure compliance, data redundancy, and
                uninterrupted uptime.
              </p>
              <ul className="trust-list">
                <li>
                  <Shield size={18} /> End-to-end data encryption
                </li>
                <li>
                  <Clock size={18} /> 99.99% Guaranteed uptime
                </li>
                <li>
                  <Users size={18} /> Granular role-based permissions
                </li>
              </ul>
            </div>
            <div className="trust-visual">
              <div className="security-badge-large">
                <Shield size={64} className="security-icon" />
                <div className="security-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="contact">
        <div className="section-inner contact-inner">
          <div className="contact-left">
            <p className="contact-label">Contact</p>
            <h2 className="contact-title">Let's talk.</h2>
            <p className="contact-subtitle">
              Have questions about PIMS? We'd love to hear from you and help you
              get started.
            </p>
            <p className="contact-info-item">hello@pims.io</p>
            <p className="contact-info-item">+91-5559900199</p>
          </div>
          <div className="contact-right">
            <form className="contact-form" onSubmit={(e) => e.preventDefault()}>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Name</label>
                  <input
                    className="contact-input"
                    type="text"
                    placeholder="Your Name"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Email</label>
                  <input
                    className="contact-input"
                    type="email"
                    placeholder="Your@pharmacy.com"
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Message</label>
                <textarea
                  className="contact-input contact-textarea"
                  placeholder="Tell us about your pharmacy..."
                />
              </div>
              <button className="contact-btn" type="submit">
                Send Message
              </button>
            </form>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Home;
