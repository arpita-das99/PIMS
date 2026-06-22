import React, { useEffect, useState } from "react"
import "./IncomingOrders.css"
import { getOrders, updateOrder } from "../../../services/orderService"
import { CheckCircle, XCircle } from "lucide-react"
import { toast } from "sonner"

const statusClasses = {
  Pending:   "status-pending",
  Approved:  "status-approved",
  Shipped:   "status-shipped",
  Delivered: "status-delivered",
  Cancelled: "status-cancelled",
}

const progressStatus = {
  Approved: "Shipped",
  Shipped:  "Delivered",
}

const IncomingOrders = () => {
  const [search, setSearch] = useState("")
  const [incomingOrders, setIncomingOrders] = useState([])
  const [updating, setUpdating] = useState(null)
  const [user, setUser] = useState(null)

  useEffect(() => {
    const storedUser = localStorage.getItem("user")
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser))
      } catch (error) {
        console.error("Unable to parse user from localStorage:", error)
      }
    }
  }, [])

  const fetchOrders = async (currentUser) => {
    try {
      const params = currentUser?.distributorId ? { distributorId: currentUser.distributorId } : {}
      const data = await getOrders(params)
      setIncomingOrders(data)
    } catch (error) {
      console.error(error)
      toast.error("Unable to load incoming orders. Please refresh and try again.");
    }
  }

  useEffect(() => {
    if (user !== null) fetchOrders(user)
  }, [user])

  const handleStatusUpdate = async (orderId, newStatus) => {
    const id = orderId?._id || orderId?.id || orderId
    setUpdating(id + newStatus)
    try {
      await updateOrder(id, { status: newStatus })
      await fetchOrders(user)
      toast.success(`Order marked as ${newStatus}`);
    } catch (error) {
      console.error(error)
      toast.error("Failed to update order status")
    } finally {
      setUpdating(null)
    }
  }

  const searchValue = search.trim().toLowerCase()
  const filtered = incomingOrders.filter((item) =>
    item.orderId?.toLowerCase().includes(searchValue) ||
    item.createdBy?.name?.toLowerCase().includes(searchValue) ||
    item.distributor?.company?.toLowerCase().includes(searchValue)
  )

  return (
    <div className="incoming-orders">
      <div className="io-header">
        <div>
          <p className="io-subtitle">Orders received from pharmacies — accept, reject, or advance their status</p>
        </div>
      </div>

      <div className="io-stats-grid">
        {["Pending", "Approved", "Shipped", "Delivered", "Cancelled"].map((s) => (
          <div key={s} className="io-stat-card">
            <p className="io-stat-label">{s}</p>
            <h2 className={`io-stat-value io-stat-${s.toLowerCase()}`}>
              {incomingOrders.filter((o) => o.status === s).length}
            </h2>
          </div>
        ))}
      </div>

      <div className="io-toolbar">
        <input
          type="text"
          placeholder="Search by order ID or pharmacy..."
          className="io-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="io-table-wrapper">
        <table className="io-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Order ID</th>
              <th>Pharmacy</th>
              <th>Items</th>
              <th>Amount</th>
              <th>Date</th>
              <th>Status</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {filtered.length > 0 ? filtered.map((item, index) => {
              const id = item._id || item.id

              return (
                <tr key={id}>
                  <td className="td-muted">{index + 1}</td>
                  <td className="td-name">{item.orderId}</td>
                  <td>{item.createdBy?.name || "—"}</td>
                  <td className="td-count">{item.medicines?.length || 0}</td>
                  <td>₹{item.totalAmount ?? 0}</td>
                  <td className="td-muted">{new Date(item.createdAt).toLocaleDateString("en-IN")}</td>
                  <td>
                    <span className={`io-status ${statusClasses[item.status] || ""}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>
                    {item.status === "Pending" ? (
                      <div className="io-action-btns">
                        <button
                          className="io-accept-btn"
                          disabled={!!updating}
                          onClick={() => handleStatusUpdate(id, "Approved")}
                        >
                          {updating === id + "Approved" ? "..." : (
                            <><CheckCircle size={13} /> Accept</>
                          )}
                        </button>
                        <button
                          className="io-reject-btn"
                          disabled={!!updating}
                          onClick={() => handleStatusUpdate(id, "Cancelled")}
                        >
                          {updating === id + "Cancelled" ? "..." : (
                            <><XCircle size={13} /> Reject</>
                          )}
                        </button>
                      </div>
                    ) : progressStatus[item.status] ? (
                      <button
                        className="io-progress-btn"
                        disabled={!!updating}
                        onClick={() => handleStatusUpdate(id, progressStatus[item.status])}
                      >
                        {updating === id + progressStatus[item.status] ? "..." : `Mark ${progressStatus[item.status]}`}
                      </button>
                    ) : (
                      <span className="td-muted">—</span>
                    )}
                  </td>
                </tr>
              )
            }) : (
              <tr>
                <td colSpan="8" style={{ textAlign: "center", padding: "20px", color: "#64748b" }}>
                  No orders found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default IncomingOrders
