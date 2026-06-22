import React, { useEffect, useState } from "react"
import "./SuperAdminOverview.css"


const statCards = [
  { label: "Total Pharmacies", value: "524", sub: "Registered on platform", trend: "+12 this month", up: true, color: "stat-teal" },
  { label: "Total Distributors", value: "138", sub: "Active distributors", trend: "+4 this month", up: true, color: "stat-green" },
  { label: "Total Users", value: "3,842", sub: "Across all roles", trend: "+94 this week", up: true, color: "stat-indigo" },
  { label: "Monthly Revenue", value: "₹9.2L", sub: "Subscription revenue", trend: "+18% from last month", up: true, color: "stat-green" },
  { label: "Pending Approvals", value: "7", sub: "Pharmacies awaiting review", trend: "3 urgent", up: false, color: "stat-amber" },
  { label: "AI Model Uptime", value: "99.9%", sub: "Last 30 days", trend: "All systems normal", up: true, color: "stat-teal" },
]

const recentActivity = [
  { action: "New pharmacy registered", detail: "MedPlus, Guwahati — awaiting approval", time: "5 mins ago", dot: "dot-teal" },
  { action: "Subscription renewed", detail: "CityPharm, Mumbai — ₹4,999/month", time: "22 mins ago", dot: "dot-green" },
  { action: "New distributor added", detail: "HealthLine Distributors, Delhi", time: "1 hour ago", dot: "dot-teal" },
  { action: "AI model updated", detail: "Demand forecast model v2.1 deployed", time: "3 hours ago", dot: "dot-indigo" },
  { action: "Pharmacy suspended", detail: "QuickMed, Pune — policy violation", time: "5 hours ago", dot: "dot-red" },
  { action: "System log alert", detail: "High API usage detected — resolved", time: "8 hours ago", dot: "dot-amber" },
]

const topPharmacies = [
  { name: "MedPlus Pharmacy", city: "Mumbai", revenue: "₹2.4L", status: "Active" },
  { name: "CityPharm", city: "Delhi", revenue: "₹1.9L", status: "Active" },
  { name: "HealthFirst", city: "Bangalore", revenue: "₹1.6L", status: "Active" },
  { name: "QuickMed", city: "Chennai", revenue: "₹1.2L", status: "Active" },
  { name: "CarePlus", city: "Hyderabad", revenue: "₹0.9L", status: "Active" },
]

const SuperAdminOverview = () => {
  const [overview, setOverview] = useState({
    statCards,
    recentActivity,
    topPharmacies,
  })


  const todayLabel = new Date().toLocaleDateString("en-IN", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  const formatActivityTime = (time) => {
    const parsed = new Date(time)
    return Number.isNaN(parsed.getTime()) ? time : parsed.toLocaleString("en-IN")
  }

  return (
    <div className="sa-overview">

      {/* GREETING */}
      <div className="sa-overview-greeting">
        <div>
          <h2 className="sa-greeting-title">Good morning, Super Admin 👋</h2>
          <p className="sa-greeting-sub">Here's your platform summary for today.</p>
        </div>
        <p className="sa-greeting-date">{todayLabel}</p>
      </div>

      {/* STAT CARDS */}
      <div className="sa-overview-stats">
        {overview.statCards.map((card, i) => (
          <div key={i} className={`sa-stat-card ${card.color}`}>
            <div className="sa-stat-top">
              <p className="sa-stat-label">{card.label}</p>
              <div className="sa-stat-icon" />
            </div>
            <p className="sa-stat-value">{card.value}</p>
            <p className="sa-stat-sub">{card.sub}</p>
            <p className={`sa-stat-trend ${card.up ? "up" : "down"}`}>
              {card.up ? "↑" : "↓"} {card.trend}
            </p>
          </div>
        ))}
      </div>

      {/* BOTTOM ROW */}
      <div className="sa-overview-bottom">

        {/* RECENT ACTIVITY */}
        <div className="sa-overview-card">
          <div className="sa-overview-card-header">
            <div>
              <p className="sa-overview-card-title">Recent Activity</p>
              <p className="sa-overview-card-sub">Last 24 hours</p>
            </div>
            <button className="sa-card-view-all">View all</button>
          </div>
          <div className="sa-activity-list">
            {overview.recentActivity.map((item, i) => (
              <div key={i} className="sa-activity-item">
                <span className={`sa-activity-dot ${item.dot}`}></span>
                <div className="sa-activity-content">
                  <p className="sa-activity-action">{item.action}</p>
                  <p className="sa-activity-detail">{item.detail}</p>
                </div>
                <p className="sa-activity-time">{formatActivityTime(item.time)}</p>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="sa-overview-right-col">

          {/* TOP PHARMACIES */}
          <div className="sa-overview-card">
            <div className="sa-overview-card-header">
              <div>
                <p className="sa-overview-card-title">Top Pharmacies</p>
                <p className="sa-overview-card-sub">By revenue this month</p>
              </div>
            </div>
            <div className="sa-top-pharmacies">
              {overview.topPharmacies.map((p, i) => (
                <div key={i} className="sa-pharmacy-row">
                  <div className="sa-pharmacy-rank">{i + 1}</div>
                  <div className="sa-pharmacy-info">
                    <p className="sa-pharmacy-name">{p.name}</p>
                    <p className="sa-pharmacy-city">{p.city}</p>
                  </div>
                  <p className="sa-pharmacy-revenue">{p.revenue}</p>
                  <span className="sa-pharmacy-status">{p.status}</span>
                </div>
              ))}
            </div>
          </div>

          {/* PLATFORM HEALTH */}
          <div className="sa-overview-card">
            <div className="sa-overview-card-header">
              <div>
                <p className="sa-overview-card-title">Platform Health</p>
                <p className="sa-overview-card-sub">System status</p>
              </div>
            </div>
            <div className="sa-platform-health">
              <div className="sa-health-row">
                <span className="sa-health-label">API Server</span>
                <span className="sa-health-status status-ok">● Online</span>
              </div>
              <div className="sa-health-row">
                <span className="sa-health-label">Database</span>
                <span className="sa-health-status status-ok">● Online</span>
              </div>
              <div className="sa-health-row">
                <span className="sa-health-label">AI Model</span>
                <span className="sa-health-status status-ok">● Running</span>
              </div>
              <div className="sa-health-row">
                <span className="sa-health-label">Notifications</span>
                <span className="sa-health-status status-ok">● Active</span>
              </div>
              <div className="sa-health-row">
                <span className="sa-health-label">Backup</span>
                <span className="sa-health-status status-warn">● Scheduled</span>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default SuperAdminOverview
