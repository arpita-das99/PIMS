import React, { useEffect, useState } from "react"
import "./PendingApprovals.css"
import { getPendingApprovals } from "../../../services/superAdminService"

const PendingApprovals = () => {
  const [approvals, setApprovals] = useState([])

  useEffect(() => {
    const fetchApprovals = async () => {
      try {
        const data = await getPendingApprovals()
        setApprovals(data)
      } catch (error) {
        console.error(error)
      }
    }

    fetchApprovals()
  }, [])

  return (
    <div className="pending-approvals">

      <div className="pa-header">
        <div>
          <h2 className="pa-title">Pending Approvals</h2>
          <p className="pa-subtitle">
            Review and approve pharmacy registrations
          </p>
        </div>
      </div>

      <div className="pa-table-wrapper">

        <table className="pa-table">

          <thead>
            <tr>
              <th>#</th>
              <th>Pharmacy</th>
              <th>Owner</th>
              <th>Location</th>
              <th>Submitted</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {approvals.map((item, index) => (
              <tr key={item._id || item.id}>
                <td className="td-muted">{index + 1}</td>
                <td className="td-name">{item.name}</td>
                <td>{item.owner}</td>
                <td className="td-muted">{item.location}</td>
                <td className="td-muted">{new Date(item.createdAt).toLocaleDateString("en-IN")}</td>

                <td>
                  <div className="pa-actions">

                    <button className="approve-btn">
                      Approve
                    </button>

                    <button className="reject-btn">
                      Reject
                    </button>

                  </div>
                </td>
              </tr>
            ))}
          </tbody>

        </table>

      </div>

    </div>
  )
}

export default PendingApprovals
