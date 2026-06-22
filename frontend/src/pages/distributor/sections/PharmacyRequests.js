import React, { useEffect, useState } from "react";
import "./PharmacyRequests.css";
import { getLinkRequests, respondToLinkRequest } from "../../../services/distributorService";
import { CheckCircle, XCircle, Link2, Building2 } from "lucide-react";
import { toast } from "sonner";

const PharmacyRequests = () => {
  const [allRequests, setAllRequests] = useState([]);
  const [responding, setResponding] = useState(null);
  const [search, setSearch] = useState("");

  const fetchLinkRequests = async () => {
    try {
      const data = await getLinkRequests();
      setAllRequests(data);
    } catch (error) {
      console.error(error);
      toast.error("Unable to load pharmacy requests. Please refresh and try again.");
    }
  };

  useEffect(() => {
    fetchLinkRequests();
  }, []);

  const pendingRequests = allRequests.filter((r) => r.status === "Pending");
  const linkedPharmacies = allRequests.filter((r) => r.status === "Accepted");

  const handleRespond = async (id, action) => {
    setResponding(id + action);
    try {
      await respondToLinkRequest(id, action);
      await fetchLinkRequests();
    } catch (error) {
      console.error(error);
      toast.error("Failed to respond to link request.");
    } finally {
      setResponding(null);
    }
  };

  const filteredLinked = linkedPharmacies.filter((r) =>
    r.pharmacyName?.toLowerCase().includes(search.toLowerCase()) ||
    r.adminId?.name?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="pharmacy-requests">
      <div className="pr-header">
        <div>
          <p className="pr-label">PHARMACY REQUESTS</p>
          <p className="pr-subtitle">
            Manage pharmacy link requests and view all connected pharmacies
          </p>
        </div>
      </div>

      <div className="pr-stats-grid">
        <div className="pr-stat-card">
          <p className="pr-stat-label">Pending Requests</p>
          <h2
            className="pr-stat-value"
            style={{ color: pendingRequests.length > 0 ? "#7c3aed" : undefined }}
          >
            {pendingRequests.length}
          </h2>
          <p className="pr-stat-sub">Awaiting your response</p>
        </div>
        <div className="pr-stat-card">
          <p className="pr-stat-label">Linked Pharmacies</p>
          <h2 className="pr-stat-value" style={{ color: "#16a34a" }}>
            {linkedPharmacies.length}
          </h2>
          <p className="pr-stat-sub">Active connections</p>
        </div>
      </div>

      {/* PENDING LINK REQUESTS */}
      {pendingRequests.length > 0 && (
        <div className="pr-link-card">
          <div className="pr-link-header">
            <Link2 size={15} />
            <span>Pending Link Requests</span>
            <span className="pr-link-badge">{pendingRequests.length}</span>
          </div>

          {pendingRequests.map((req) => (
            <div key={req._id} className="pr-link-item">
              <div className="pr-link-info">
                <p className="pr-link-name">{req.pharmacyName}</p>
                <p className="pr-link-meta">
                  Requested by {req.adminId?.name || "Admin"} &middot;{" "}
                  {new Date(req.createdAt).toLocaleDateString("en-IN")}
                </p>
              </div>
              <div className="pr-action-btns">
                <button
                  className="pr-accept-btn"
                  disabled={!!responding}
                  onClick={() => handleRespond(req._id, "accept")}
                >
                  {responding === req._id + "accept" ? "..." : (
                    <><CheckCircle size={13} /> Accept</>
                  )}
                </button>
                <button
                  className="pr-reject-btn"
                  disabled={!!responding}
                  onClick={() => handleRespond(req._id, "reject")}
                >
                  {responding === req._id + "reject" ? "..." : (
                    <><XCircle size={13} /> Reject</>
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* LINKED PHARMACIES TABLE */}
      <div className="pr-section-title">
        <Building2 size={15} />
        <span>Linked Pharmacies</span>
      </div>

      <div className="pr-toolbar">
        <input
          type="text"
          className="pr-search"
          placeholder="Search by pharmacy name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      <div className="pr-table-wrapper">
        <table className="pr-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Pharmacy Name</th>
              <th>Admin</th>
              <th>Linked On</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {filteredLinked.length > 0 ? (
              filteredLinked.map((item, index) => (
                <tr key={item._id}>
                  <td className="td-muted">{index + 1}</td>
                  <td className="td-name">{item.pharmacyName}</td>
                  <td className="td-muted">{item.adminId?.name || "—"}</td>
                  <td className="td-muted">
                    {new Date(item.updatedAt).toLocaleDateString("en-IN")}
                  </td>
                  <td>
                    <span className="pr-status status-approved">Linked</span>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="td-empty">
                  {search ? "No pharmacies match your search" : "No linked pharmacies yet"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PharmacyRequests;
