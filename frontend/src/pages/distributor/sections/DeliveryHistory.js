import React, { useEffect, useState } from "react"
import "./DeliveryHistory.css"
import { getOrders } from "../../../services/orderService"
import { toast } from "sonner";

const DeliveryHistory = () => {
  const [history, setHistory] = useState([])

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const data = await getOrders({ status: "Delivered" })
        setHistory(data)
      } catch (error) {
        console.error(error)
        toast.error("Unable to load delivery history. Please refresh and try again.");
      }
    }

    fetchHistory()
  }, [])

  return (
    <div className="delivery-history">

      <div className="dh-header">
        <div>
          <p className="dh-subtitle">
            View completed medicine deliveries
          </p>
        </div>
      </div>

      <div className="dh-table-wrapper">

        <table className="dh-table">

          <thead>
            <tr>
              <th>#</th>
              <th>Order ID</th>
              <th>Pharmacy</th>
              <th>Driver</th>
              <th>Delivered On</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {history.length > 0 ? history.map((item, index) => (
              <tr key={item._id || item.id}>
                <td className="td-muted">{index + 1}</td>
                <td className="td-name">{item.orderId}</td>
                <td>{item.createdBy?.name || "—"}</td>
                <td className="td-muted">—</td>
                <td className="td-muted">{new Date(item.updatedAt || item.createdAt).toLocaleDateString("en-IN")}</td>
                <td>
                  <span className="dh-status">{item.status}</span>
                </td>
              </tr>
            )) : (
              <tr>
                <td colSpan="6" style={{ textAlign: "center", padding: "24px", color: "#64748b" }}>
                  No delivery history found
                </td>
              </tr>
            )}
          </tbody>

        </table>

      </div>

    </div>
  )
}

export default DeliveryHistory
