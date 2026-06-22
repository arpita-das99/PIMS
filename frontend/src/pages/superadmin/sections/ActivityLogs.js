import React, { useEffect, useState } from "react"
import "./ActivityLogs.css"
import { getStockHistory } from "../../../services/stockHistoryService"

const ActivityLogs = () => {
  const [logs, setLogs] = useState([])

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const data = await getStockHistory()
        setLogs(data)
      } catch (error) {
        console.error(error)
      }
    }

    fetchLogs()
  }, [])

  return (
    <div className="activity-logs">

      <div className="al-header">
        <div>
          <h2 className="al-title">Activity Logs</h2>
          <p className="al-subtitle">
            Recent user activities across the platform
          </p>
        </div>
      </div>

      <div className="al-table-wrapper">

        <table className="al-table">

          <thead>
            <tr>
              <th>#</th>
              <th>User</th>
              <th>Action</th>
              <th>Time</th>
            </tr>
          </thead>

          <tbody>
            {logs.map((item, index) => (
              <tr key={item._id || item.id}>

                <td className="td-muted">
                  {index + 1}
                </td>

                <td className="td-name">
                  {item.by || "System"}
                </td>

                <td>
                  {item.type} - {item.medicine}
                </td>

                <td className="td-muted">
                  {new Date(item.createdAt).toLocaleString("en-IN")}
                </td>

              </tr>
            ))}
          </tbody>

        </table>

      </div>

    </div>
  )
}

export default ActivityLogs
