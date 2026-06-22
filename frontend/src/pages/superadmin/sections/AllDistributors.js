import React, { useEffect, useState } from "react"
import "./AllDistributors.css"
import { getDistributors } from "../../../services/distributorService"

const statusClasses = {
  Active: "status-active",
  Inactive: "status-inactive"
}

const AllDistributors = () => {
  const [search, setSearch] = useState("")
  const [distributors, setDistributors] = useState([])

  useEffect(() => {
    const fetchDistributors = async () => {
      try {
        const data = await getDistributors()
        setDistributors(data)
      } catch (error) {
        console.error(error)
      }
    }

    fetchDistributors()
  }, [])

  const filtered = distributors.filter((item) =>
    item.company?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="all-distributors">

      <div className="ad-header">
        <div>
          <h2 className="ad-title">All Distributors</h2>
          <p className="ad-subtitle">
            Manage all registered distributors
          </p>
        </div>
      </div>

      <div className="ad-toolbar">

        <input
          type="text"
          placeholder="Search distributor..."
          className="ad-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

      </div>

      <div className="ad-table-wrapper">

        <table className="ad-table">

          <thead>
            <tr>
              <th>#</th>
              <th>Company</th>
              <th>Owner</th>
              <th>Location</th>
              <th>Products</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((item, index) => (
              <tr key={item._id || item.id}>

                <td className="td-muted">
                  {index + 1}
                </td>

                <td className="td-name">
                  {item.company}
                </td>

                <td>
                  {item.contact}
                </td>

                <td className="td-muted">
                  {item.email}
                </td>

                <td className="td-count">
                  {item.medicines || 0}
                </td>

                <td>
                  <span className={`ad-status ${statusClasses[item.status]}`}>
                    {item.status}
                  </span>
                </td>

              </tr>
            ))}
          </tbody>

        </table>

      </div>

    </div>
  )
}

export default AllDistributors
