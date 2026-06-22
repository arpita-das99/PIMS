import React, { useEffect, useState } from "react"
import {
  TrendingUp,
  TrendingDown,
  Receipt,
  Package,
  AlertTriangle,
  Pill,
  Plus,
} from 'lucide-react'
import "./StaffOverview.css"
import { getDashboardStats } from "../../../services/dashboardService"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Filler,
  Tooltip,
  Legend,
} from "chart.js"
import { Line, Doughnut } from "react-chartjs-2"
import { toast } from "sonner";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Filler, Tooltip, Legend)

const StaffOverview = ({ setActivePage, user }) => {
  const [dashboard, setDashboard] = useState({
    currentMonthRevenue: 0,
    todayRevenue: 0,
    todayBillCount: 0,
    todayVsYesterdayGrowth: 0,
    totalOrders: 0,
    lowStock: 0,
    outOfStock: 0,
    stockHealth: { inStock: 0, lowStock: 0, outOfStock: 0 },
    chartData: [],
    activityLogs: [],
  })

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await getDashboardStats()
        setDashboard(data)
      } catch (error) {
        console.error(error)
        toast.error("Unable to load dashboard data. Please refresh and try again.");
      }
    }

    fetchDashboard()
  }, [])

  const chartData = dashboard.chartData?.length
    ? dashboard.chartData
    : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({
        day,
        sales: 0,
        salesPercent: 0,
      }))

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  })

  return (
    <div className="staff-overview">

      {/* ── WORKSPACE HERO BANNER ── */}
      <div className="staff-overview-greeting">
        <div>
          <h2 className="staff-greeting-title">
            {(() => {
              const hrs = new Date().getHours();
              const greet = hrs < 12 ? "Good morning" : hrs < 18 ? "Good afternoon" : "Good evening";
              return `${greet}, ${user?.name || "Staff Member"}`;
            })()}
          </h2>
          <p className="staff-greeting-sub">Here's your shift summary for today.</p>
        </div>
        <p className="staff-greeting-date">{todayLabel}</p>
      </div>

      {/* ── KPI METRIC CARDS GRID ── */}
      <div className="staff-overview-stats">
        
        {/* Today's Sales */}
        <div className="staff-stat-card stat-teal">
          <div className="staff-stat-top">
            <p className="staff-stat-label">Today's Sales</p>
            <div className="staff-stat-icon">
              <TrendingUp size={18} />
            </div>
          </div>
          <h3 className="staff-stat-value">₹{dashboard.todayRevenue}</h3>
          <p className="staff-stat-sub">Bills generated today</p>
          <span className={`staff-stat-trend ${dashboard.todayVsYesterdayGrowth >= 0 ? "up" : "down"}`}>
            {dashboard.todayVsYesterdayGrowth >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {dashboard.todayVsYesterdayGrowth >= 0 ? "+" : ""}{dashboard.todayVsYesterdayGrowth}% from yesterday
          </span>
        </div>

        {/* Bills Generated */}
        <div className="staff-stat-card stat-indigo">
          <div className="staff-stat-top">
            <p className="staff-stat-label">Bills Generated</p>
            <div className="staff-stat-icon">
              <Receipt size={18} />
            </div>
          </div>
          <h3 className="staff-stat-value">{dashboard.todayBillCount || 0}</h3>
          <p className="staff-stat-sub">Invoices today</p>
          <span className="staff-stat-trend up">
            Bills today
          </span>
        </div>

        {/* Stock Entries */}
        <div className="staff-stat-card stat-green">
          <div className="staff-stat-top">
            <p className="staff-stat-label">Stock Entries</p>
            <div className="staff-stat-icon">
              <Package size={18} />
            </div>
          </div>
          <h3 className="staff-stat-value">{dashboard.activityLogs?.length || 0}</h3>
          <p className="staff-stat-sub">Items updated today</p>
          <span className="staff-stat-trend up">
            This week
          </span>
        </div>

        {/* Low Stock Items */}
        <div className="staff-stat-card stat-red">
          <div className="staff-stat-top">
            <p className="staff-stat-label">Low Stock Items</p>
            <div className="staff-stat-icon">
              <AlertTriangle size={18} />
            </div>
          </div>
          <h3 className="staff-stat-value">{dashboard.lowStock}</h3>
          <p className="staff-stat-sub">Need reorder</p>
          <span className="staff-stat-trend down">
            <TrendingDown size={12} /> {dashboard.outOfStock || 0} out of stock
          </span>
        </div>

      </div>

      {/* ── PRIMARY ANALYTICS GRID (VISUAL CHARTS) ── */}
      <div className="staff-chart-card">
        <div className="staff-chart-header">
          <div>
            <h3 className="staff-chart-title">Weekly Sales Analytics</h3>
            <p className="staff-chart-subtitle">Revenue performance this week</p>
          </div>
          <div className="staff-chart-actions">
            <div className="staff-chart-legend">
              <span className="legend-dot teal-dot"></span>
              <span className="legend-text">Sales Value (₹)</span>
            </div>
            <select className="staff-chart-filter-select">
              <option value="7days">Last 7 Days</option>
              <option value="30days">Last 30 Days</option>
            </select>
          </div>
        </div>

        <div className="staff-chartjs-wrap">
          <Line
            data={{
              labels: chartData.map(d => d.day),
              datasets: [{
                label: "Sales (₹)",
                data: chartData.map(d => d.sales),
                borderColor: "#0d9488",
                backgroundColor: "rgba(13,148,136,0.1)",
                borderWidth: 2.5,
                pointBackgroundColor: "#0d9488",
                pointRadius: 4,
                pointHoverRadius: 6,
                tension: 0.4,
                fill: true,
              }],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              plugins: {
                legend: { display: false },
                tooltip: { callbacks: { label: ctx => ` ₹${ctx.raw}` } },
              },
              scales: {
                x: { grid: { display: false }, ticks: { color: "#94a3b8", font: { size: 11 } } },
                y: { grid: { color: "#f1f5f9" }, ticks: { color: "#94a3b8", font: { size: 11 }, callback: v => `₹${v}` } },
              },
            }}
          />
        </div>
      </div>

      {/* ── SECONDARY CONTENT INTERFACE SYSTEM MATRIX ── */}
      <div className="staff-overview-bottom">

        {/* REAL-TIME SYSTEM ACTIVITY */}
        <div className="staff-overview-card">
          <div className="staff-overview-card-header">
            <div>
              <h3 className="staff-overview-card-title">Recent Activity</h3>
              <p className="staff-overview-card-sub">Last 24 hours</p>
            </div>
            <button className="staff-card-view-all" onClick={() => setActivePage("sales-history")}>View all</button>
          </div>

          <div className="staff-activity-list">
            
            {dashboard.activityLogs?.length ? dashboard.activityLogs.map((activity, index) => (
              <div className="staff-activity-item" key={activity._id || index}>
                <div className="staff-activity-left-block">
                  <span className={`staff-activity-dot ${index % 2 === 0 ? "dot-green" : "dot-indigo"}`} />
                  <div className="staff-activity-content">
                    <p className="staff-activity-action">{activity.action}</p>
                    <p className="staff-activity-detail">{activity.detail}</p>
                  </div>
                </div>
                <span className="staff-activity-time">{new Date(activity.createdAt).toLocaleDateString("en-IN")}</span>
              </div>
            )) : (
              <div className="staff-activity-item">
                <div className="staff-activity-left-block">
                  <span className="staff-activity-dot dot-green" />
                  <div className="staff-activity-content">
                    <p className="staff-activity-action">No recent activity</p>
                    <p className="staff-activity-detail">Stock and billing actions will appear here.</p>
                  </div>
                </div>
              </div>
            )}

          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="staff-overview-right-col">

          {/* QUICK ACTIONS WORKSPACE */}
          <div className="staff-overview-card">
            <div className="staff-overview-card-header">
              <div>
                <h3 className="staff-overview-card-title">Quick Actions</h3>
                <p className="staff-overview-card-sub">Common tasks</p>
              </div>
            </div>
            
            <div className="staff-quick-actions">
              <button className="staff-quick-action-btn" onClick={() => setActivePage("new-bill") }>
                <div className="staff-qa-icon qa-teal">
                  <Receipt size={16} />
                </div>
                <span className="staff-qa-label">New Bill</span>
              </button>

              <button className="staff-quick-action-btn" onClick={() => setActivePage("stock-entry") }>
                <div className="staff-qa-icon qa-indigo">
                  <Plus size={16} />
                </div>
                <span className="staff-qa-label">Stock Entry</span>
              </button>

              <button className="staff-quick-action-btn" onClick={() => setActivePage("view-medicines") }>
                <div className="staff-qa-icon qa-green">
                  <Pill size={16} />
                </div>
                <span className="staff-qa-label">View Inventory</span>
              </button>

              <button className="staff-quick-action-btn" onClick={() => setActivePage("low-stock") }>
                <div className="staff-qa-icon qa-red">
                  <AlertTriangle size={16} />
                </div>
                <span className="staff-qa-label">Low Stock</span>
              </button>
            </div>
          </div>

          {/* STOCK HEALTH */}
          <div className="staff-overview-card">
            <div className="staff-overview-card-header">
              <div>
                <h3 className="staff-overview-card-title">Stock Health</h3>
                <p className="staff-overview-card-sub">Current status</p>
              </div>
            </div>

            <div className="staff-doughnut-wrap">
              <Doughnut
                data={{
                  labels: ["In Stock", "Low Stock", "Critical / Out"],
                  datasets: [{
                    data: [
                      dashboard.stockHealth?.inStock || 0,
                      dashboard.stockHealth?.lowStock || 0,
                      dashboard.stockHealth?.outOfStock || 0,
                    ],
                    backgroundColor: [
                      "rgba(13,148,136,0.8)",
                      "rgba(245,158,11,0.8)",
                      "rgba(239,68,68,0.8)",
                    ],
                    borderWidth: 0,
                    hoverOffset: 6,
                  }],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: "68%",
                  plugins: {
                    legend: { position: "bottom", labels: { font: { size: 11 }, color: "#475569", padding: 12 } },
                    tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${ctx.raw}%` } },
                  },
                }}
              />
            </div>
          </div>

        </div>
      </div>
    </div>
  )
}

export default StaffOverview
