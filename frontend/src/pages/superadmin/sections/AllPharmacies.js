import React, { useEffect, useState } from "react"
import "./AllPharmacies.css"
import { getAllPharmacies } from "../../../services/superAdminService"

const statusClasses = {
  Active: "status-active",
  Inactive: "status-inactive"
}

const AllPharmacies = () => {
  const [search, setSearch] = useState("")
  const [pharmacies, setPharmacies] = useState([])

  useEffect(() => {
    const fetchPharmacies = async () => {
      try {
        const data = await getAllPharmacies()
        setPharmacies(data)
      } catch (error) {
        console.error(error)
      }
    }

    fetchPharmacies()
  }, [])

  const filtered = pharmacies.filter((item) =>
    item.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="all-pharmacies">

      <div className="ap-header">
        <div>
          <h2 className="ap-title">All Pharmacies</h2>
          <p className="ap-subtitle">
            Manage all registered pharmacies
          </p>
        </div>
      </div>

      <div className="ap-toolbar">
        <input
          type="text"
          placeholder="Search pharmacy..."
          className="ap-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="ap-table-wrapper">

        <table className="ap-table">

          <thead>
            <tr>
              <th>#</th>
              <th>Pharmacy</th>
              <th>Owner</th>
              <th>Location</th>
              <th>Staff</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((item, index) => (
              <tr key={item._id || item.id}>
                <td className="td-muted">{index + 1}</td>
                <td className="td-name">{item.name}</td>
                <td>{item.owner}</td>
                <td className="td-muted">{item.location}</td>
                <td className="td-count">{item.staff}</td>

                <td>
                  <span className={`ap-status ${statusClasses[item.status]}`}>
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

export default AllPharmacies
