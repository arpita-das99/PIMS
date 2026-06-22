import React, { useEffect, useState } from "react"
import "./LinkedDistributors.css"
import { Edit3, Send, Trash2, X } from "lucide-react"
import { toast } from "sonner"
import {
  getDistributors,
  getRegisteredDistributorUsers,
  sendLinkRequest,
  updateDistributor,
  deleteDistributor,
} from "../../../services/distributorService"




const statusClasses = {
  Active: "status-active",
  Inactive: "status-inactive"
}

const LinkedDistributors = () => {

  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("All")

  const [distributors, setDistributors] = useState([])
  const [registeredUsers, setRegisteredUsers] = useState([])
  const [selectedUserId, setSelectedUserId] = useState("")
  const [sending, setSending] = useState(false)
  const [editItem, setEditItem] = useState(null)
  const [editForm, setEditForm] = useState({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchDistributors()
    fetchRegisteredUsers()
  }, [])

  const fetchDistributors = async () => {
    try {
      const data = await getDistributors()
      setDistributors(data)
    } catch (error) {
      console.error(error)
    }
  }

  const fetchRegisteredUsers = async () => {
    try {
      const data = await getRegisteredDistributorUsers()
      setRegisteredUsers(data)
    } catch (error) {
      console.error(error)
    }
  }

  const filtered = distributors.filter((item) => {
    const matchSearch =
      item.company?.toLowerCase().includes(search.toLowerCase())

    const matchFilter =
      filter === "All" || item.status === filter

    return matchSearch && matchFilter
  })

  const handleDelete = (id) => {
    toast("Remove this distributor?", {
      description: "This action cannot be undone.",
      action: {
        label: "Delete",
        onClick: async () => {
          try {
            await deleteDistributor(id)
            setDistributors(prev => prev.filter(d => d._id !== id))
            toast.success("Distributor removed")
          } catch (error) {
            toast.error(error.response?.data?.message || "Error deleting distributor")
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
      company: item.company || "",
      contact: item.contact || "",
      email: item.email || "",
      phone: item.phone || "",
      location: item.location || "",
      status: item.status || "Active",
    })
  }

  const handleEditChange = (e) => {
    setEditForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleEditSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await updateDistributor(editItem._id, editForm)
      setEditItem(null)
      fetchDistributors()
      toast.success("Distributor updated")
    } catch (error) {
      toast.error(error.response?.data?.message || "Error updating distributor")
    } finally {
      setSaving(false)
    }
  }

  const handleSendLinkRequest = async () => {
    if (!selectedUserId) {
      toast.error("Please select a distributor")
      return
    }

    setSending(true)
    try {
      await sendLinkRequest({ distributorUserId: selectedUserId })
      toast.success("Link request sent successfully")
      setSelectedUserId("")
      fetchRegisteredUsers()
    } catch (error) {
      console.error(error)
      toast.error(error.response?.data?.message || "Error sending link request")
    } finally {
      setSending(false)
    }
  }

  return (
    <>
    <div className="linked-distributors">

      {/* PAGE HEADER */}
      <div className="dist-page-header">

        <div>
          <p className="page-label">
            DISTRIBUTOR MANAGEMENT
          </p>

          <p className="dist-subtitle">
            Manage pharmacy supplier relationships and distributor access
          </p>
        </div>
      </div>

      {/* QUICK STATS */}
      <div className="dist-stats-grid">

        <div className="dist-stat-card">
          <p className="dist-stat-label">
            Total Distributors
          </p>

          <h2 className="dist-stat-value">
            {distributors.length}
          </h2>

          <p className="dist-stat-sub">
            Active supplier connections
          </p>
        </div>

        <div className="dist-stat-card">
          <p className="dist-stat-label">
            Active Suppliers
          </p>

          <h2 className="dist-stat-value green">
            {
              distributors.filter(
                (d) => d.status === "Active"
              ).length
            }
          </h2>

          <p className="dist-stat-sub">
            Currently operational
          </p>
        </div>

        <div className="dist-stat-card">
          <p className="dist-stat-label">
            Inactive
          </p>

          <h2 className="dist-stat-value red">
            {
              distributors.filter(
                (d) => d.status === "Inactive"
              ).length
            }
          </h2>

          <p className="dist-stat-sub">
            Suspended distributors
          </p>
        </div>

      </div>

         
            

      {/* SEND LINK REQUEST FORM */}
      <div className="dist-form-card">

        <div className="dist-form-header">
          <div>
            <h3 className="dist-form-title">
              Send Link Request
            </h3>

            <p className="dist-form-subtitle">
              Select a registered distributor to send a partnership link request
            </p>
          </div>
        </div>

        <div className="form-row">

          <div className="form-group" style={{ flex: 1 }}>
            <label className="form-label">
              Distributor Name
            </label>

            <select
              className="form-input dist-user-select"
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
            >
              <option value="">— Select a distributor —</option>
              {registeredUsers.map((u) => (
                <option
                  key={u._id}
                  value={u._id}
                  disabled={u.isLinked}
                >
                  {u.name}{u.isLinked ? " (Already Linked)" : ""}
                </option>
              ))}
            </select>
          </div>

        </div>

        <div className="form-actions">

          <button
            className="form-btn-cancel"
            onClick={() => setSelectedUserId("")}
            disabled={sending}
          >
            Reset
          </button>

          <button
            className="form-btn-submit"
            onClick={handleSendLinkRequest}
            disabled={sending || !selectedUserId}
          >
            <Send size={14} style={{ marginRight: 6 }} />
            {sending ? "Sending..." : "Send Link Request"}
          </button>

        </div>

      </div>

      {/* TOOLBAR */}
      <div className="dist-toolbar">

        <input
          type="text"
          placeholder="Search distributor..."
          className="dist-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="dist-select"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All Status</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

      </div>

      {/* TABLE */}
      <div className="dist-table-wrapper">

        <table className="dist-table">

          <thead>
            <tr>
              <th>#</th>
              <th>Company</th>
              <th>Contact Person</th>
              <th>Phone</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>

            {filtered.length > 0 ? (

              filtered.map((item, index) => (

                <tr key={item._id || item.id}>

                  <td className="td-muted">
                    {index + 1}
                  </td>

                  <td className="td-name">
                    {item.company}
                  </td>

                  <td className="td-muted">
                    {item.contact}
                  </td>

                  <td className="td-muted">
                    {item.phone}
                  </td>

                  <td>
                    <span
                      className={`dist-status ${statusClasses[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </td>

                  <td className="td-muted">
                    {new Date(item.joined || item.createdAt).toLocaleDateString("en-IN")}
                  </td>

                  <td>
                    <div className="dist-actions">

                       <button
                        className="dist-btn delete-btn"
                        title="Delete"
                        onClick={() => handleDelete(item._id)}
                      >
                        <Trash2 size={14} color="#f43f5e" />
                      </button>

                      <button
                        className="dist-btn"
                        title="Edit"
                        onClick={() => openEdit(item)}
                      >
                        <Edit3 size={14} />
                      </button>



                    </div>
                  </td>

                </tr>
              ))

            ) : (

              <tr>
                <td
                  colSpan="9"
                  className="td-empty"
                >
                  No distributors found
                </td>
              </tr>

            )}

          </tbody>

        </table>

      </div>

      <div className="dist-footer">
        <p>
          Showing {filtered.length} of {distributors.length} distributors
        </p>
      </div>

    </div>

    {editItem && (
      <div className="modal-overlay" onClick={() => setEditItem(null)}>
        <div className="order-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 500, width: "100%" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
            <h3 style={{ margin: 0 }}>Edit Distributor</h3>
            <button onClick={() => setEditItem(null)} style={{ background: "none", border: "none", cursor: "pointer" }}>
              <X size={18} />
            </button>
          </div>
          <form onSubmit={handleEditSave}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "14px" }}>
              {[
                { label: "Company Name", name: "company", type: "text" },
                { label: "Contact Person", name: "contact", type: "text" },
                { label: "Email", name: "email", type: "email" },
                { label: "Phone", name: "phone", type: "text" },
                { label: "Location", name: "location", type: "text" },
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
              <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <label style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>Status</label>
                <select
                  name="status"
                  value={editForm.status}
                  onChange={handleEditChange}
                  style={{ padding: "8px 10px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13 }}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
              </div>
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
    </>
  )
}

export default LinkedDistributors
