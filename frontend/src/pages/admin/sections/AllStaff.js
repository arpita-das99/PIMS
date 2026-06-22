import React, { useEffect, useState } from "react";
import { Trash2, Edit3, X } from "lucide-react";
import "./AllStaff.css";
import "../../../components/ui/FormStyles.css";
import { getStaff, deleteStaff, updateStaff } from "../../../services/staffService";
import { toast } from "sonner";

const statusClasses = {
  Active: "status-active",
  Inactive: "status-inactive",
};

const AllStaff = () => {
  const [staff, setStaff] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [editItem, setEditItem] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      const data = await getStaff();
      setStaff(data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = (id) => {
    toast("Remove this staff member?", {
      description: "This action cannot be undone.",
      action: {
        label: "Delete",
        onClick: async () => {
          try {
            await deleteStaff(id);
            setStaff(prev => prev.filter(s => (s._id || s.id) !== id));
            toast.success("Staff member removed");
          } catch (error) {
            toast.error(error.response?.data?.message || "Error deleting staff");
          }
        },
      },
      cancel: {
        label: "Cancel",
        onClick: () => {},
      },
    });
  };

  const openEdit = (item) => {
    setEditItem(item);
    setEditForm({
      name: item.name || "",
      email: item.email || "",
      phone: item.phone || "",
      role: item.role || "",
      salary: item.salary ?? "",
    });
  };

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const id = editItem._id || editItem.id;
      await updateStaff(id, editForm);
      setEditItem(null);
      await fetchStaff();
    } catch (error) {
      console.error(error);
      toast.error(error.response?.data?.message || "Error updating staff");
    } finally {
      setSaving(false);
    }
  };

  const filteredStaff = staff.filter((item) => {
    const matchSearch = item.name?.toLowerCase().includes(search.toLowerCase());

    const matchFilter = filter === "All" || item.status === filter;

    return matchSearch && matchFilter;
  });

  return (
    <div className="all-staff">
      {/* ── SECTION HEADER ARCHITECTURE ── */}
      <div className="staff-header">
        <div>
          <span className="staff-section-label">Overview Matrix</span>
          <p className="staff-subtitle">
            Manage pharmacy operational staff configurations and profile records
          </p>
        </div>
      </div>

      {/* ── METRIC STATS GRID ── */}
      <div className="staff-stats-grid">
        <div className="staff-stat-card">
          <p className="staff-stat-label">Total Staff</p>
          <h3 className="staff-stat-value">{staff.length}</h3>
          <span className="staff-stat-sub">All registered staff</span>
        </div>

        <div className="staff-stat-card">
          <p className="staff-stat-label">Active Staff</p>
          <h3 className="staff-stat-value green">{staff.filter(s => s.status === "Active").length}</h3>
          <span className="staff-stat-sub">Active accounts</span>
        </div>

        <div className="staff-stat-card">
          <p className="staff-stat-label">Morning Shift</p>
          <h3 className="staff-stat-value blue">{staff.filter(s => s.shift === "Morning").length}</h3>
          <span className="staff-stat-sub">On morning shift</span>
        </div>

        <div className="staff-stat-card">
          <p className="staff-stat-label">Inactive</p>
          <h3 className="staff-stat-value red">{staff.filter(s => s.status === "Inactive").length}</h3>
          <span className="staff-stat-sub">Inactive accounts</span>
        </div>
      </div>

      {/* ── OPERATIONAL TOOLBAR FILTER NODES ── */}
      <div className="staff-toolbar">
        <input
          type="text"
          placeholder="Search staff members..."
          className="staff-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          className="staff-select"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="All">All Status Types</option>
          <option value="Active">Active Only</option>
          <option value="Inactive">Inactive Only</option>
        </select>
      </div>

      {/* ── HIGH-END PERSISTENT DATA TABLE ── */}
      <div className="staff-table-wrapper">
        <table className="staff-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Role</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Salary</th>
              <th>Joined</th>
              <th>Status</th>
              <th style={{ textAlign: "right" }}>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredStaff.length > 0 ? (
              filteredStaff.map((item, index) => (
                <tr key={item._id}>
                  <td className="td-muted">{index + 1}</td>
                  <td className="td-name">{item.name}</td>
                  <td>{item.role}</td>
                  <td className="td-muted">{item.email}</td>
                  <td className="td-muted">{item.phone}</td>
                  <td>₹{item.salary || 0}</td>
                  <td className="td-muted">
                    {item.createdAt ? new Date(item.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "—"}
                  </td>
                  <td>
                    <span
                      className={`staff-status ${statusClasses[item.status]}`}
                    >
                      {item.status}
                    </span>
                  </td>
                  <td>
                    <div className="staff-actions">
                      <button className="staff-btn delete-btn" title="Delete" onClick={() => handleDelete(item._id || item.id)}>
                        <Trash2 size={14} color="#f43f5e" />
                      </button>
                      <button className="staff-btn" title="Edit" onClick={() => openEdit(item)}>
                        <Edit3 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="10" className="td-empty">
                  No staff members matched your search criteria
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* ── DATA PACK FOOTER TERMINAL ── */}
      <div className="staff-footer">
        <p>
          Showing {filteredStaff.length} of {staff.length} entries registered
        </p>
      </div>

      {editItem && (
        <div className="modal-overlay" onClick={() => setEditItem(null)}>
          <div className="order-modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 480, width: "100%" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <h3 style={{ margin: 0 }}>Edit Staff Member</h3>
              <button onClick={() => setEditItem(null)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleEditSave}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                {[
                  { label: "Full Name", name: "name", type: "text" },
                  { label: "Email", name: "email", type: "email" },
                  { label: "Phone", name: "phone", type: "text" },
                  { label: "Monthly Salary (₹)", name: "salary", type: "number" },
                ].map(field => (
                  <div key={field.name} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <label style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>{field.label}</label>
                    <input
                      type={field.type}
                      name={field.name}
                      value={editForm[field.name]}
                      onChange={handleEditChange}
                      onWheel={field.type === "number" ? (e) => e.target.blur() : undefined}
                      style={{ padding: "8px 10px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13 }}
                    />
                  </div>
                ))}
                <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                  <label style={{ fontSize: 12, fontWeight: 600, color: "#475569" }}>Role</label>
                  <select
                    name="role"
                    value={editForm.role}
                    onChange={handleEditChange}
                    style={{ padding: "8px 10px", border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13 }}
                  >
                    <option value="cashier">Cashier</option>
                    <option value="inventory_staff">Inventory Staff</option>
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
    </div>
  );
};

export default AllStaff;
