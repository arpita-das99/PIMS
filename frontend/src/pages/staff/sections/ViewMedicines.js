import React, { useEffect, useState } from "react"
import "./ViewMedicines.css"
import { getMedicines } from "../../../services/inventoryService"
import { toast } from "sonner";

const statusClasses = {
  Available: "status-available",
  "Low Stock": "status-low",
  "Out of Stock": "status-out"
}

const ViewMedicines = () => {
  const [search, setSearch] = useState("")
  const [medicines, setMedicines] = useState([])

  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        const data = await getMedicines()
        setMedicines(data)
      } catch (error) {
        console.error(error)
        toast.error("Unable to load medicines. Please refresh and try again.");
      }
    }

    fetchMedicines()
  }, [])

  const filtered = medicines.filter((item) =>
    item.name?.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="view-medicines">

      <div className="vm-header">
        <div>
          <h2 className="vm-title">View Medicines</h2>
          <p className="vm-subtitle">
            Monitor available medicines in inventory
          </p>
        </div>
      </div>

      <div className="vm-toolbar">
        <input
          type="text"
          placeholder="Search medicine..."
          className="vm-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="vm-table-wrapper">

        <table className="vm-table">

          <thead>
            <tr>
              <th>#</th>
              <th>Medicine</th>
              <th>Category</th>
              <th>Stock</th>
              <th>Expiry</th>
              <th>Status</th>
            </tr>
          </thead>

          <tbody>
            {filtered.map((item, index) => (
              <tr key={item._id || item.id}>
                <td className="td-muted">{index + 1}</td>
                <td className="td-name">{item.name}</td>
                <td className="td-muted">{item.category}</td>
                <td className="td-stock">{item.stock}</td>
                <td className="td-muted">{new Date(item.expiry).toLocaleDateString("en-IN")}</td>

                <td>
                  <span className={`vm-status ${statusClasses[item.status] || statusClasses.Available}`}>
                    {item.status === "In Stock" ? "Available" : item.status}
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

export default ViewMedicines
