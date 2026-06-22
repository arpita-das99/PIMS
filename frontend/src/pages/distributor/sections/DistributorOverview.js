import React, { useEffect, useState } from "react"
import "./DistributorOverview.css"
import {
  Package,
  Truck,
  TrendingUp,
  Receipt,
  Clock,
  BriefcaseMedical,
  TrendingDown,
} from 'lucide-react'
import { getOrders } from "../../../services/orderService"
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js"
import { Bar } from "react-chartjs-2"
import { toast } from "sonner";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend)

const DistributorOverview = ({ setActivePage }) => {
  const [orders, setOrders] = useState([])
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    let parsedUser = null
    if (storedUser) {
      try {
        parsedUser = JSON.parse(storedUser)
        setUser(parsedUser)
      } catch (e) {
        console.error("Error parsing user from localStorage:", e)
      }
    }

    const fetchOrders = async () => {
      try {
        // FIX: filter orders by this distributor's linked distributor ID
        // The distributor field on orders holds the Distributor model _id
        // We pass distributorId if available on the user object
        const params = parsedUser?.distributorId
          ? { distributorId: parsedUser.distributorId }
          : {}
        const data = await getOrders(params)
        setOrders(data)
      } catch (err) {
        console.error("Error fetching orders:", err)
        toast.error("Unable to load orders. Please refresh and try again.");
      } finally {
        setLoading(false)
      }
    }

    fetchOrders()
  }, [])

  // Calculations
  const totalOrdersCount = orders.length
  const pendingOrders = orders.filter(o => o.status === "Pending" || o.status === "Approved" || o.status === "Shipped")
  const pendingDeliveriesCount = pendingOrders.length
  const inTransitCount = orders.filter(o => o.status === "Shipped").length
  const preparingCount = orders.filter(o => o.status === "Pending" || o.status === "Approved").length
  
  const deliveredOrders = orders.filter(o => o.status === "Delivered")
  const totalRevenue = deliveredOrders.reduce((sum, o) => sum + (o.totalAmount || o.amount || 0), 0)
  
  const pendingPayments = pendingOrders.reduce((sum, o) => sum + (o.totalAmount || o.amount || 0), 0)
  const pharmacyRequestsCount = orders.filter(o => o.status === "Pending").length

  // Percentages for progress bars
  const denom = totalOrdersCount || 1
  const deliveredPct = Math.round((deliveredOrders.length / denom) * 100)
  const inTransitPct = Math.round((inTransitCount / denom) * 100)
  const pendingPct = Math.round((orders.filter(o => o.status === "Pending").length / denom) * 100)

  // Top 5 recent orders
  const recentOrders = orders.slice(0, 5)

  const greetingName = user ? user.name : "MedSupply Co."
  const currentDateString = new Date().toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  })

  const getDotColorClass = (status) => {
    switch (status) {
      case "Delivered": return "dot-green"
      case "Shipped":
      case "Approved": return "dot-amber"
      case "Pending": return "dot-indigo"
      case "Cancelled": return "dot-red"
      default: return "dot-indigo"
    }
  }

  if (loading) {
    return (
      <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: "400px", fontSize: "16px", fontWeight: "600", color: "#64748b" }}>
        <p>Loading overview metrics...</p>
      </div>
    )
  }

  return (
    <div className="dist-overview">

      {/* ── WORKSPACE HERO BANNER ── */}
      <div className="dist-overview-greeting">
        <div>
          <h2 className="dist-greeting-title">Good morning, {greetingName}</h2>
          <p className="dist-greeting-sub">Here's your distribution summary for today.</p>
        </div>
        <p className="dist-greeting-date">{currentDateString}</p>
      </div>

      {/* ── KPI METRIC CARDS GRID ── */}
      <div className="dist-overview-stats">
        

        {/* Pending Deliveries */}
        <div className="dist-stat-card stat-amber">
          <div className="dist-stat-top">
            <p className="dist-stat-label">Pending Deliveries</p>
            <div className="dist-stat-icon">
              <Clock size={18} />
            </div>
          </div>
          <h3 className="dist-stat-value">{pendingDeliveriesCount}</h3>
          <p className="dist-stat-sub">{inTransitCount} in transit</p>
          <span className="dist-stat-trend up">
            <TrendingUp size={12} /> {preparingCount} preparing
          </span>
        </div>

        {/* Today's Revenue */}
        <div className="dist-stat-card stat-teal">
          <div className="dist-stat-top">
            <p className="dist-stat-label">Total Revenue</p>
            <div className="dist-stat-icon">
              <TrendingUp size={18} />
            </div>
          </div>
          <h3 className="dist-stat-value">
            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(totalRevenue)}
          </h3>
          <p className="dist-stat-sub">From all delivered orders</p>
          <span className="dist-stat-trend up">
            <TrendingUp size={12} /> {deliveredOrders.length} completed
          </span>
        </div>

        {/* Pending Payments */}
        <div className="dist-stat-card stat-red">
          <div className="dist-stat-top">
            <p className="dist-stat-label">Pending Payments</p>
            <div className="dist-stat-icon">
              <Receipt size={18} />
            </div>
          </div>
          <h3 className="dist-stat-value">
            {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(pendingPayments)}
          </h3>
          <p className="dist-stat-sub">Unpaid orders</p>
          <span className="dist-stat-trend down">
            <TrendingDown size={12} /> {pharmacyRequestsCount} pending approval
          </span>
        </div>

        {/* Pharmacy Requests */}
        <div className="dist-stat-card stat-indigo">
          <div className="dist-stat-top">
            <p className="dist-stat-label">Pharmacy Requests</p>
            <div className="dist-stat-icon">
              <BriefcaseMedical size={18} />
            </div>
          </div>
          <h3 className="dist-stat-value">{pharmacyRequestsCount}</h3>
          <p className="dist-stat-sub">Awaiting approval</p>
          <span className="dist-stat-trend down">
            <TrendingDown size={12} /> {orders.filter(o => o.status === "Pending").length} new
          </span>
        </div>
      </div>

      {/* ── SECONDARY CONTENT INTERFACE SYSTEM MATRIX ── */}
      <div className="dist-overview-bottom">

        {/* RECENT ORDERS TIMELINE */}
        <div className="dist-overview-card">
          <div className="dist-overview-card-header">
            <div>
              <h3 className="dist-overview-card-title">Recent Orders</h3>
              <p className="dist-overview-card-sub">Latest updates</p>
            </div>
            <button className="dist-card-view-all" onClick={() => setActivePage("incoming-orders")}>
              View all
            </button>
          </div>
          
          <div className="dist-activity-list">
            {recentOrders.length > 0 ? (
              recentOrders.map((item) => {
                const customerName = item.customer || item.createdBy?.name || "Connected Pharmacy";
                const amountValue = item.totalAmount || item.amount || 0;
                return (
                  <div className="dist-activity-item" key={item._id || item.id}>
                    <div className="dist-activity-left-block">
                      <span className={`dist-activity-dot ${getDotColorClass(item.status)}`} />
                      <div className="dist-activity-content">
                        <p className="dist-activity-action">Order #{item.orderId} - {item.status}</p>
                        <p className="dist-activity-detail">
                          {customerName} — ₹{amountValue.toLocaleString("en-IN")}
                        </p>
                      </div>
                    </div>
                    <span className="dist-activity-time">
                      {new Date(item.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short"
                      })}
                    </span>
                  </div>
                );
              })
            ) : (
              <p style={{ padding: "20px", textAlign: "center", color: "#64748b" }}>
                No recent orders found
              </p>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN */}
        <div className="dist-overview-right-col">

          {/* QUICK ACTIONS WORKSPACE */}
          <div className="dist-overview-card">
            <div className="dist-overview-card-header">
              <div>
                <h3 className="dist-overview-card-title">Quick Actions</h3>
                <p className="dist-overview-card-sub">Common tasks</p>
              </div>
            </div>
            
            <div className="dist-quick-actions">
              <button className="dist-quick-action-btn" onClick={() => setActivePage("incoming-orders")}>
                <div className="dist-qa-icon qa-teal">
                  <Package size={16} />
                </div>
                <span className="dist-qa-label">View Orders</span>
              </button>

              <button className="dist-quick-action-btn" onClick={() => setActivePage("delivery-tracking")}>
                <div className="dist-qa-icon qa-amber">
                  <Truck size={16} />
                </div>
                <span className="dist-qa-label">Track Delivery</span>
              </button>

              <button className="dist-quick-action-btn" onClick={() => setActivePage("incoming-orders")}>
                <div className="dist-qa-icon qa-indigo">
                  <Receipt size={16} />
                </div>
                <span className="dist-qa-label">New Invoice</span>
              </button>

              <button className="dist-quick-action-btn" onClick={() => setActivePage("pharmacy-requests")}>
                <div className="dist-qa-icon qa-green">
                  <BriefcaseMedical size={16} />
                </div>
                <span className="dist-qa-label">Pharmacy Requests</span>
              </button>
            </div>
          </div>

          {/* DELIVERY STATUS */}
          <div className="dist-overview-card">
            <div className="dist-overview-card-header">
              <div>
                <h3 className="dist-overview-card-title">Delivery Status</h3>
                <p className="dist-overview-card-sub">Overall overview</p>
              </div>
            </div>
            
            <div className="dist-chartjs-wrap">
              <Bar
                data={{
                  labels: ["Delivered", "In Transit", "Pending"],
                  datasets: [{
                    label: "Orders %",
                    data: [deliveredPct, inTransitPct, pendingPct],
                    backgroundColor: [
                      "rgba(13,148,136,0.8)",
                      "rgba(245,158,11,0.8)",
                      "rgba(239,68,68,0.8)",
                    ],
                    borderRadius: 6,
                    borderSkipped: false,
                  }],
                }}
                options={{
                  indexAxis: "y",
                  responsive: true,
                  maintainAspectRatio: false,
                  plugins: {
                    legend: { display: false },
                    tooltip: { callbacks: { label: ctx => ` ${ctx.raw}%` } },
                  },
                  scales: {
                    x: { grid: { color: "#f1f5f9" }, ticks: { color: "#94a3b8", font: { size: 11 }, callback: v => `${v}%` }, max: 100 },
                    y: { grid: { display: false }, ticks: { color: "#475569", font: { size: 12 } } },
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

export default DistributorOverview