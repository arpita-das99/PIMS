import {
  TrendingUp,
  TrendingDown,
  IndianRupee,
  Package,
  Users,
  AlertTriangle,
  PlusCircle,
  FileText,
  UserPlus,
  Truck,
  Loader2
} from "lucide-react";
import "./Overview.css";
import { useEffect, useState } from "react";
import { getDashboardStats } from "../../../services/dashboardService";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar, Doughnut } from "react-chartjs-2";
import { toast } from "sonner";

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

const Overview = ({ setActivePage, user }) => {
  const [loading, setLoading] = useState(true);
  const [dashboard, setDashboard] = useState({
    totalRevenue: 0,
    currentMonthRevenue: 0,
    revenueGrowth: 0,
    medicineGrowth: 0,
    todayRevenue: 0,
    totalMedicines: 0,
    totalStaff: 0,
    lowStock: 0,
    outOfStock: 0,
    nearExpiry: 0,
    stockHealth: {
      inStock: 0,
      nearExpiry: 0,
      lowStock: 0,
      outOfStock: 0,
    },
    chartData: [],
    activityLogs: [],
  });
  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const data = await getDashboardStats();
        setDashboard(data);
      } catch (error) {
        console.error(error);
        toast.error("Unable to load dashboard data. Please refresh and try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

if (loading) {
  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", padding: "1rem" }}>
      <Loader2 size={32} style={{ animation: "spin 1s linear infinite" }} />
    </div>
  );
}
  const chartData =
    dashboard.chartData?.length > 0
      ? dashboard.chartData
      : ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => ({
          day,
          sales: 0,
          orders: 0,
          salesPercent: 0,
          ordersPercent: 0,
        }));

  const todayLabel = new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="overview">
      {/* ── WORKSPACE HERO BANNER ── */}
      <div className="overview-greeting">
        <div className="overview-greeting-text">
          <h1 className="greeting-title">
            {(() => {
              const hrs = new Date().getHours();
              const greet = hrs < 12 ? "Good morning" : hrs < 18 ? "Good afternoon" : "Good evening";
              return `${greet}, ${user?.name || "Admin"}`;
            })()}
          </h1>
          <p className="greeting-sub">
            Here is what's happening with your pharmacy management workspace today.
          </p>
        </div>
        <div className="greeting-date">{todayLabel}</div>
      </div>

      {/* ── KPI METRIC CARDS GRID ── */}
      <div className="overview-stats">
        {/* Total Revenue */}
        <div className="stat-card stat-teal">
          <div className="stat-top">
            <p className="stat-label">Total Revenue</p>
            <div className="stat-icon">
              <IndianRupee size={18} />
            </div>
          </div>
          <h3 className="stat-value">₹{dashboard.currentMonthRevenue}</h3>
          <p className="stat-sub">Gross sales this month</p>
          <span className={`trend-pill ${dashboard.revenueGrowth >= 0 ? "up" : "down"}`}>
            {dashboard.revenueGrowth >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {dashboard.revenueGrowth >= 0 ? "+" : ""}{dashboard.revenueGrowth}%
          </span>
        </div>

        {/* Active Inventory */}
        <div className="stat-card stat-indigo">
          <div className="stat-top">
            <p className="stat-label">Active Items</p>
            <div className="stat-icon">
              <Package size={18} />
            </div>
          </div>
          <h3 className="stat-value">{dashboard.totalMedicines}</h3>
          <p className="stat-sub">Tracked pharmaceutical SKUs</p>
          <span className={`trend-pill ${dashboard.medicineGrowth >= 0 ? "up" : "down"}`}>
            {dashboard.medicineGrowth >= 0 ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {dashboard.medicineGrowth >= 0 ? "+" : ""}{dashboard.medicineGrowth}%
          </span>
        </div>

        {/* Total Staff */}
        <div className="stat-card stat-green">
          <div className="stat-top">
            <p className="stat-label">Total Staff</p>
            <div className="stat-icon">
              <Users size={18} />
            </div>
          </div>
          <h3 className="stat-value">{dashboard.totalStaff}</h3>
          <p className="stat-sub">Active user accounts</p>
          <span className="trend-pill up">
            {dashboard.totalStaff} registered
          </span>
        </div>

        {/* Critical Shortages */}
        <div className="stat-card stat-red">
          <div className="stat-top">
            <p className="stat-label">Critical Alerts</p>
            <div className="stat-icon">
              <AlertTriangle size={18} />
            </div>
          </div>
          <h3 className="stat-value">
            {dashboard.lowStock + dashboard.outOfStock + dashboard.nearExpiry}
          </h3>
          <p className="stat-sub">Out of stock or expiring soon</p>
          <span className="trend-pill down">
            <TrendingDown size={12} /> Action needed
          </span>
        </div>
      </div>

      {/* ── PRIMARY ANALYTICS GRID (VISUAL CHARTS) ── */}
      <div className="overview-analytics-grid">
        {/* Operational Performance — Bar Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-header-left">
              <h3 className="chart-title">Operational Performance</h3>
              <p className="chart-subtitle">Daily sales value vs order volume</p>
            </div>
          </div>
          <div className="chartjs-wrap">
            <Bar
              data={{
                labels: chartData.map(d => d.day),
                datasets: [
                  {
                    label: "Sales (₹)",
                    data: chartData.map(d => d.sales),
                    backgroundColor: "rgba(13,148,136,0.75)",
                    borderRadius: 6,
                    borderSkipped: false,
                  },
                  {
                    label: "Orders",
                    data: chartData.map(d => d.orders),
                    backgroundColor: "rgba(99,102,241,0.65)",
                    borderRadius: 6,
                    borderSkipped: false,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: "top", labels: { font: { size: 12 }, color: "#475569" } },
                  tooltip: { callbacks: { label: ctx => ctx.dataset.label === "Sales (₹)" ? ` ₹${ctx.raw}` : ` ${ctx.raw} orders` } },
                },
                scales: {
                  x: { grid: { display: false }, ticks: { color: "#94a3b8", font: { size: 11 } } },
                  y: { grid: { color: "#f1f5f9" }, ticks: { color: "#94a3b8", font: { size: 11 } } },
                },
              }}
            />
          </div>
        </div>

        {/* Inventory Status — Doughnut Chart */}
        <div className="chart-card">
          <div className="chart-header">
            <div className="chart-header-left">
              <h3 className="chart-title">Inventory Status</h3>
              <p className="chart-subtitle">Live stock health breakdown</p>
            </div>
          </div>
          <div className="chartjs-wrap chartjs-doughnut-wrap">
            <Doughnut
              data={{
                labels: ["Optimal Stock", "Near Expiry", "Low Stock", "Critical/Out"],
                datasets: [{
                  data: [
                    dashboard.stockHealth?.inStock || 0,
                    dashboard.stockHealth?.nearExpiry || 0,
                    dashboard.stockHealth?.lowStock || 0,
                    dashboard.stockHealth?.outOfStock || 0,
                  ],
                  backgroundColor: [
                    "rgba(13,148,136,0.8)",
                    "rgba(99,102,241,0.8)",
                    "rgba(16,185,129,0.8)",
                    "rgba(239,68,68,0.8)",
                  ],
                  borderWidth: 0,
                  hoverOffset: 6,
                }],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                cutout: "70%",
                plugins: {
                  legend: { position: "bottom", labels: { font: { size: 12 }, color: "#475569", padding: 16 } },
                  tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${ctx.raw}%` } },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* ── SECONDARY CONTENT INTERFACE SYSTEM MATRIX ── */}
      <div className="overview-bottom">
        {/* Real-time System Audit Logging Activity */}
        <div className="overview-card">
          <div className="overview-card-header">
            <div>
              <h3 className="overview-card-title">Live Operation Logs</h3>
              <p className="overview-card-sub">
                Real-time tracking of workspace mutations and system adjustments
              </p>
            </div>
            <button className="card-view-all" onClick={() => setActivePage("stock-history")}>View System Logs</button>
          </div>

          <div className="activity-list">
            {dashboard.activityLogs?.length > 0 ? (
              dashboard.activityLogs.map((activity, index) => (
                <div className="activity-item" key={activity._id || index}>
                  <div className="activity-left-block">
                    <span className={`activity-dot ${index % 4 === 0 ? "dot-teal" : index % 4 === 1 ? "dot-green" : index % 4 === 2 ? "dot-red" : "dot-indigo"}`} />
                    <div className="activity-content">
                      <p className="activity-action">{activity.action}</p>
                      <p className="activity-detail">{activity.detail}</p>
                    </div>
                  </div>
                  <span className="activity-time">
                    {new Date(activity.createdAt).toLocaleDateString("en-IN")}
                  </span>
                </div>
              ))
            ) : (
              <div className="activity-item">
                <div className="activity-left-block">
                  <span className="activity-dot dot-teal" />
                  <div className="activity-content">
                    <p className="activity-action">No activity yet</p>
                    <p className="activity-detail">
                      Stock changes will appear here after staff updates inventory.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Global Quick Action Router Panel */}
        <div className="overview-right-col">
          <div className="overview-card">
            <div className="overview-card-header">
              <div>
                <h3 className="overview-card-title">Quick Actions Workspace</h3>
                <p className="overview-card-sub">
                  Instant pipeline execution nodes
                </p>
              </div>
            </div>

            <div className="quick-actions">
              <button className="quick-action-btn" onClick={() => setActivePage("all-medicines")}>
                <div className="qa-icon qa-teal">
                  <PlusCircle size={16} />
                </div>
                <span className="qa-label">Dispense Meds</span>
              </button>

              <button className="quick-action-btn" onClick={() => setActivePage("orders-page")}>
                <div className="qa-icon qa-indigo">
                  <FileText size={16} />
                </div>
                <span className="qa-label">Generate Invoice</span>
              </button>

              <button className="quick-action-btn" onClick={() => setActivePage("add-staff")}>
                <div className="qa-icon qa-green">
                  <UserPlus size={16} />
                </div>
                <span className="qa-label">Invite Staff</span>
              </button>

              <button className="quick-action-btn" onClick={() => setActivePage("orders-page")}>
                <div className="qa-icon qa-red">
                  <Truck size={16} />
                </div>
                <span className="qa-label">Order Supply</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Overview;
