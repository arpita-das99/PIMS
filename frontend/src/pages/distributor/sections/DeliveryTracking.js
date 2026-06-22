import React, { useEffect, useState } from "react"
import "./DeliveryTracking.css"
import { getOrders } from "../../../services/orderService"
import { toast } from "sonner";

const statusClasses = {
  Pending:   "status-preparing",
  Approved:  "status-preparing",
  Shipped:   "status-transit",
  Delivered: "status-delivered",
  Cancelled: "status-cancelled",
}

const statusLabels = {
  Pending:   "Preparing",
  Approved:  "Preparing",
  Shipped:   "In Transit",
  Delivered: "Delivered",
  Cancelled: "Cancelled",
}

const DeliveryTracking = () => {
  const [search, setSearch] = useState("")
  const [deliveries, setDeliveries] = useState([])

  useEffect(() => {
    const fetchDeliveries = async () => {
      try {
        const data = await getOrders()
        setDeliveries(data.filter(o => o.status !== "Delivered" && o.status !== "Cancelled"))
      } catch (error) {
        console.error(error)
        toast.error("Unable to load deliveries. Please refresh and try again.");
      }
    }

    fetchDeliveries()
  }, [])

  const filtered = deliveries.filter((item) => {
    const pharmacy = item.createdBy?.name || ""
    return pharmacy.toLowerCase().includes(search.toLowerCase()) ||
      item.orderId?.toLowerCase().includes(search.toLowerCase())
  })

  return (
    <div className="delivery-tracking">

      <div className="dt-header">
        <div>
          <p className="dt-subtitle">
            Monitor ongoing medicine deliveries
          </p>
        </div>
      </div>

      <div className="dt-toolbar">
        <input
          type="text"
          placeholder="Search pharmacy..."
          className="dt-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="dt-table-wrapper">

        <table className="dt-table">

          <thead>
            <tr>
              <th>#</th>
              <th>Order ID</th>
              <th>Pharmacy</th>
              <th>Driver</th>
              <th>Vehicle</th>
              <th>Status</th>
              <th>ETA</th>
            </tr>
          </thead>

          <tbody>
            {filtered.length > 0 ? filtered.map((item, index) => {
              const eta = item.estimatedDeliveryTime ||
                (item.expectedDeliveryDate
                  ? new Date(item.expectedDeliveryDate).toLocaleDateString("en-IN")
                  : "—")
              return (
                <tr key={item._id || item.id}>
                  <td className="td-muted">{index + 1}</td>
                  <td className="td-name">{item.orderId}</td>
                  <td>{item.createdBy?.name || "—"}</td>
                  <td className="td-muted">{item.driverName || "—"}</td>
                  <td className="td-muted">{item.vehicleNumber || "—"}</td>
                  <td>
                    <span className={`dt-status ${statusClasses[item.status] || ""}`}>
                      {statusLabels[item.status] || item.status}
                    </span>
                  </td>
                  <td className="td-count">{eta}</td>
                </tr>
              )
            }) : (
              <tr>
                <td colSpan="7" style={{ textAlign: "center", padding: "24px", color: "#64748b" }}>
                  No active deliveries
                </td>
              </tr>
            )}
          </tbody>

        </table>

      </div>

    </div>
  )
}

export default DeliveryTracking
