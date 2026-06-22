import React, { useEffect, useState } from "react"
import { Search, SlidersHorizontal, Trash2, Edit3, Pill, AlertTriangle, XCircle, Clock, X } from "lucide-react"
import { getMedicines, deleteMedicine, updateMedicine } from "../../../services/inventoryService"
import "./Inventory.css"
import "../../../components/ui/FormStyles.css"
import { toast } from "sonner"
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js"
import { Doughnut } from "react-chartjs-2"

ChartJS.register(ArcElement, Tooltip, Legend)

const statusClasses = {
  "In Stock": "status-teal",
  "Low Stock": "status-amber",
  "Out of Stock": "status-red"
}

const Inventory = () => {
  const [medicines, setMedicines] = useState([])
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("All")
  const [loading, setLoading] = useState(true)
  const [editItem, setEditItem] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [saving, setSaving] = useState(false)

  const fetchMedicines = async () => {
    try {
      const data = await getMedicines()
      setMedicines(data)
    } catch (error) {
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchMedicines()
  }, [])

  const handleDelete = (id) => {
    toast("Delete this medicine from inventory?", {
      description: "This action cannot be undone.",
      action: {
        label: "Delete",
        onClick: async () => {
          try {
            await deleteMedicine(id)
            setMedicines(prev => prev.filter(m => (m._id || m.id) !== id))
            toast.success("Medicine deleted")
          } catch (error) {
            toast.error(error.response?.data?.message || "Error deleting medicine")
          }
        },
      },
      cancel: {
        label: "Cancel",
        onClick: () => {},
      },
    })
  }

  const openEdit = (item) => {
    setEditItem(item)
    setEditForm({
      name: item.name || "",
      category: item.category || "",
      batch: item.batch || "",
      stock: item.stock ?? "",
      price: item.price ?? "",
      costPrice: item.costPrice ?? "",
      expiry: item.expiry ? item.expiry.split("T")[0] : "",
      supplier: item.supplier || "",
    })
  }

  const handleEditChange = (e) => {
    setEditForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleEditSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const id = editItem._id || editItem.id
      await updateMedicine(id, {
        ...editForm,
        stock: Number(editForm.stock),
        price: Number(editForm.price),
        costPrice: Number(editForm.costPrice),
      })
      setEditItem(null)
      await fetchMedicines()
    } catch (error) {
      console.error(error)
      toast.error(error.response?.data?.message || "Error updating medicine")
    } finally {
      setSaving(false)
    }
  }

  const filteredMedicines = medicines.filter((item) => {
    const matchSearch = item.name?.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === "All" || item.status === filter

    return matchSearch && matchFilter
  })

  const totalMedicines = medicines.length
  const lowStock = medicines.filter((m) => m.status === "Low Stock").length
  const outOfStock = medicines.filter((m) => m.status === "Out of Stock").length
  const nearExpiry = medicines.filter((m) => {
    const expiry = new Date(m.expiry)
    const today = new Date()
    const diffDays = (expiry - today) / (1000 * 60 * 60 * 24)
    return diffDays >= 0 && diffDays <= 30
  }).length

  if (loading) {
    return (
      <div className="all-medicines">
        <p>Loading inventory...</p>
      </div>
    )
  }

  return (
    <div className="all-medicines">
      <div className="am-header">
        <div>
          <p className="am-subtitle">Manage and monitor all pharmaceutical items in inventory</p>
        </div>
      </div>

      <div className="am-stats-grid">
        <div className="am-stat-card stat-teal">
          <div className="am-stat-top">
            <p className="am-stat-label">Total Medicines</p>
            <div className="am-stat-icon"><Pill size={16} /></div>
          </div>
          <h3 className="am-stat-value">{totalMedicines}</h3>
          <span className="am-stat-sub">Active pharmaceutical SKUs</span>
        </div>

        <div className="am-stat-card stat-amber">
          <div className="am-stat-top">
            <p className="am-stat-label">Low Stock</p>
            <div className="am-stat-icon"><AlertTriangle size={16} /></div>
          </div>
          <h3 className="am-stat-value">{lowStock}</h3>
          <span className="am-stat-sub">Needs immediate restock</span>
        </div>

        <div className="am-stat-card stat-red">
          <div className="am-stat-top">
            <p className="am-stat-label">Out Of Stock</p>
            <div className="am-stat-icon"><XCircle size={16} /></div>
          </div>
          <h3 className="am-stat-value">{outOfStock}</h3>
          <span className="am-stat-sub">Currently unavailable</span>
        </div>

        <div className="am-stat-card stat-indigo">
          <div className="am-stat-top">
            <p className="am-stat-label">Near Expiry</p>
            <div className="am-stat-icon"><Clock size={16} /></div>
          </div>
          <h3 className="am-stat-value">{nearExpiry}</h3>
          <span className="am-stat-sub">Expiring within 30 days</span>
        </div>
      </div>

      {/* Inventory Status Doughnut Chart */}
      <div className="am-chart-card">
        <div className="am-chart-header">
          <h3 className="am-chart-title">Inventory Status</h3>
          <p className="am-chart-subtitle">Live stock health breakdown</p>
        </div>
        <div className="am-chart-wrap">
          <Doughnut
            data={{
              labels: ["In Stock", "Low Stock", "Out of Stock", "Near Expiry"],
              datasets: [{
                data: [
                  medicines.filter(m => m.status === "In Stock").length,
                  lowStock,
                  outOfStock,
                  nearExpiry,
                ],
                backgroundColor: [
                  "rgba(13,148,136,0.82)",
                  "rgba(245,158,11,0.82)",
                  "rgba(239,68,68,0.82)",
                  "rgba(99,102,241,0.82)",
                ],
                borderWidth: 0,
                hoverOffset: 6,
              }],
            }}
            options={{
              responsive: true,
              maintainAspectRatio: false,
              cutout: "68%",
              plugins: {
                legend: { position: "right", labels: { font: { size: 12 }, color: "#475569", padding: 16 } },
                tooltip: { callbacks: { label: ctx => ` ${ctx.label}: ${ctx.raw} items` } },
              },
            }}
          />
        </div>
      </div>

      <div className="am-toolbar">
        <div className="search-input-wrapper">
          <Search size={16} className="search-icon" />
          <input
            type="text"
            placeholder="Search medicine by name or variant..."
            className="am-search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="select-input-wrapper">
          <SlidersHorizontal size={14} className="filter-icon" />
          <select
            className="am-select"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="All">All Inventory Statuses</option>
            <option value="In Stock">In Stock</option>
            <option value="Low Stock">Low Stock</option>
            <option value="Out of Stock">Out of Stock</option>
          </select>
        </div>
      </div>

      <div className="am-table-wrapper">
        <table className="am-table">
          <thead>
            <tr>
              <th width="40">#</th>
              <th>Medicine</th>
              <th>Category</th>
              <th>Batch</th>
              <th>Stock</th>
              <th>Price</th>
              <th>Expiry</th>
              <th>Supplier</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredMedicines.length > 0 ? (
              filteredMedicines.map((item, index) => (
                <tr key={item._id || item.id || index}>
                  <td className="td-muted">{index + 1}</td>
                  <td className="td-name">{item.name}</td>
                  <td><span className="category-pill">{item.category}</span></td>
                  <td className="td-muted">{item.batch}</td>
                  <td className="td-stock">{item.stock} units</td>
                  <td className="td-dark">₹{item.price}</td>
                  <td className="td-muted">{item.expiry}</td>
                  <td className="td-muted">{item.supplier}</td>
                  <td>
                    <span className={`status-badge ${statusClasses[item.status]}`}>
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <div className="am-actions">
                      <button className="action-btn-icon delete-btn" title="Delete" onClick={() => handleDelete(item._id || item.id)}>
                        <Trash2 size={14} color="#f43f5e" />
                      </button>
                      <button className="action-btn-icon" title="Edit" onClick={() => openEdit(item)}>
                        <Edit3 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="10" className="td-empty">
                  No medical parameters match your current query.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="am-footer">
        <p>
          Displaying <strong>{filteredMedicines.length}</strong> out of <strong>{totalMedicines}</strong> active pharmaceuticals recorded.
        </p>
      </div>

      {editItem && (
        <div className="modal-overlay" onClick={() => setEditItem(null)}>
          <div className="order-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 520, width: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ margin: 0 }}>Edit Medicine</h3>
              <button onClick={() => setEditItem(null)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleEditSave}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                {[
                  { label: "Name", name: "name", type: "text" },
                  { label: "Category", name: "category", type: "text" },
                  { label: "Batch", name: "batch", type: "text" },
                  { label: "Stock", name: "stock", type: "number" },
                  { label: "Selling Price (₹)", name: "price", type: "number" },
                  { label: "Cost Price (₹)", name: "costPrice", type: "number" },
                  { label: "Expiry Date", name: "expiry", type: "date" },
                  { label: "Supplier", name: "supplier", type: "text" },
                ].map(field => (
                  <div key={field.name} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>{field.label}</label>
                    <input
                      type={field.type}
                      name={field.name}
                      value={editForm[field.name]}
                      onChange={handleEditChange}
                      style={{ padding: "8px 10px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13 }}
                    />
                  </div>
                ))}
              </div>
              <div className="modal-actions" style={{ marginTop: 20 }}>
                <button type="button" className="form-btn-cancel" onClick={() => setEditItem(null)}>Cancel</button>
                <button type="submit" className="form-btn-submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Inventory
