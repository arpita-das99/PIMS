import React, { useEffect, useState } from "react";
import "./ExpiryAlerts.css";
import { getMedicines } from "../../../services/inventoryService";
import { sendNotification } from "../../../services/notificationService";
import { toast } from "sonner";

const ExpiryAlerts = () => {
  const [inventory, setInventory] = useState([]);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    const fetchInventory = async () => {
      try {
        const data = await getMedicines();
        setInventory(data);
      } catch (error) {
        console.error(error);
      }
    };
    fetchInventory();
  }, []);

  const today = new Date();
  const expiryMedicines = inventory
    .map((item) => {
      const expiry = new Date(item.expiry);
      const days = Math.ceil((expiry - today) / (1000 * 60 * 60 * 24));
      return {
        name: item.name,
        batch: item.batch,
        expiry: expiry.toLocaleDateString("en-IN"),
        days: days < 0 ? "Expired" : `${days} Days`,
        status: days < 0 ? "Expired" : days <= 30 ? "Critical" : "Warning",
        daysValue: days,
      };
    })
    .filter((item) => item.daysValue <= 90);

  const stats = [
    { title: "Expiring Soon", value: expiryMedicines.filter((item) => item.daysValue >= 0).length },
    { title: "Critical Expiry", value: expiryMedicines.filter((item) => item.daysValue >= 0 && item.daysValue <= 30).length },
    { title: "Expired Medicines", value: expiryMedicines.filter((item) => item.daysValue < 0).length },
    { title: "Safe Inventory", value: `${inventory.length ? Math.round(((inventory.length - expiryMedicines.length) / inventory.length) * 100) : 0}%` },
  ];

  // Dynamic chart data: group by month
  const monthCounts = {};
  expiryMedicines.forEach((item) => {
    if (item.daysValue >= 0) {
      const expDate = new Date(item.expiry.split("/").reverse().join("-"));
      const label = expDate.toLocaleString("en-IN", { month: "short" });
      monthCounts[label] = (monthCounts[label] || 0) + 1;
    }
  });
  const chartItems = Object.entries(monthCounts).slice(0, 4).map(([label, value]) => ({
    label,
    value,
    type: value > 5 ? "critical" : value > 2 ? "warning" : "safe",
  }));
  const maxVal = Math.max(...chartItems.map((c) => c.value), 1);

  const expiringThisWeek = expiryMedicines.filter(
    (item) => item.daysValue >= 0 && item.daysValue <= 7
  );

  const handleAutoFill = () => {
    const expired = expiryMedicines.filter((m) => m.daysValue < 0).map((m) => m.name);
    const critical = expiryMedicines.filter((m) => m.daysValue >= 0 && m.daysValue <= 30).map((m) => `${m.name} (${m.days})`);
    let msg = "";
    if (expired.length > 0) msg += `Expired medicines (remove immediately): ${expired.join(", ")}. `;
    if (critical.length > 0) msg += `Critical expiry (within 30 days): ${critical.join(", ")}.`;
    setMessage(msg.trim() || "No critical expiry issues currently.");
  };

  const handleSend = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      await sendNotification({
        message: message.trim(),
        type: "alert",
        senderName: user.name || "Staff Member",
        targetRole: "admin",
        senderRole: "staff",
      });
      toast.success("Expiry alert sent to admin");
      setSent(true);
      setMessage("");
      setTimeout(() => setSent(false), 3000);
    } catch (error) {
      console.error(error);
      toast.error("Failed to send notification. Please try again.");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="expiry-alert-page">
      <div className="page-header">
        <div>
          <h1>Expiry Alerts</h1>
          <p>Track medicines approaching expiry dates.</p>
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((item, index) => (
          <div className="stat-card" key={index}>
            <h4>{item.title}</h4>
            <h2>{item.value}</h2>
          </div>
        ))}
      </div>

      <div className="main-grid">
        <div className="table-card large-card">
          <div className="card-header">
            <h3>Expiry Medicines</h3>
          </div>
          {expiryMedicines.length === 0 ? (
            <p style={{ padding: "20px", color: "#64748b", fontSize: "13px" }}>
              ✅ No medicines expiring within 90 days.
            </p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Batch No</th>
                  <th>Expiry Date</th>
                  <th>Remaining</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {expiryMedicines.map((item, index) => (
                  <tr key={index}>
                    <td>{item.name}</td>
                    <td>{item.batch}</td>
                    <td>{item.expiry}</td>
                    <td>{item.days}</td>
                    <td>
                      <span className={`status-badge ${item.status.toLowerCase()}`}>
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className="chart-card">
          <div className="card-header">
            <h3>Expiry Timeline</h3>
          </div>
          <div className="expiry-chart-body">
            <div className="expiry-chart-header-actions">
              <div className="chart-legends">
                <div className="legend-item"><span className="legend-dot legend-critical"></span> Critical</div>
                <div className="legend-item"><span className="legend-dot legend-warning"></span> Warning</div>
                <div className="legend-item"><span className="legend-dot legend-safe"></span> Safe</div>
              </div>
            </div>
            <div className="expiry-chart-flex">
              <div className="expiry-chart-y-axis">
                {[maxVal, Math.round(maxVal * 0.66), Math.round(maxVal * 0.33), 0].map((v, i) => (
                  <span key={i}>{v}</span>
                ))}
              </div>
              <div className="expiry-chart-container">
                <div className="expiry-chart-gridlines">
                  {[0, 1, 2, 3].map((i) => <div key={i} className="gridline"></div>)}
                </div>
                <div className="expiry-chart-display-wrapper">
                  {chartItems.length > 0 ? chartItems.map((item) => {
                    const heightPct = (item.value / maxVal) * 100;
                    return (
                      <div key={item.label} className="expiry-chart-column-track">
                        <div className={`expiry-chart-column-bar ${item.type}`} style={{ height: `${heightPct}%` }}>
                          <div className="expiry-chart-tooltip">{item.value} batches</div>
                        </div>
                        <span className="expiry-chart-axis-label">{item.label}</span>
                      </div>
                    );
                  }) : (
                    <p style={{ fontSize: "12px", color: "#94a3b8", margin: "auto" }}>No data</p>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="bottom-grid">
        <div className="weekly-card">
          <div className="card-header">
            <h3>Expiring This Week</h3>
          </div>
          {expiringThisWeek.length === 0 ? (
            <p style={{ fontSize: "13px", color: "#64748b", padding: "8px 0" }}>None expiring this week ✅</p>
          ) : (
            <ul>
              {expiringThisWeek.map((item, index) => (
                <li key={index}>{item.name} — {item.days}</li>
              ))}
            </ul>
          )}
        </div>

      </div>

      {/* NOTIFY ADMIN PANEL */}
      <div className="notify-admin-card" style={{
        background: "#fff", borderRadius: "14px",
        border: "1px solid #e2e8f0", padding: "20px 24px", marginTop: "20px"
      }}>
        <div className="card-header">
          <h3>📢 Notify Admin</h3>
          <p style={{ fontSize: "12px", color: "#64748b", marginTop: 2 }}>
            Alert the admin about expiry issues
          </p>
        </div>
        <div style={{ marginTop: "12px" }}>
          <textarea
            style={{
              width: "100%", border: "1px solid #e2e8f0", borderRadius: "8px",
              padding: "10px 14px", fontSize: "13px", color: "#334155",
              resize: "vertical", fontFamily: "inherit", outline: "none",
              boxSizing: "border-box"
            }}
            rows={3}
            placeholder="Describe the expiry issue to notify admin..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <div style={{ display: "flex", gap: "10px", marginTop: "10px" }}>
            <button
              onClick={handleAutoFill}
              style={{
                padding: "8px 16px", borderRadius: "8px", border: "1px solid #e2e8f0",
                background: "#f8fafc", color: "#475569", fontSize: "13px",
                fontWeight: "500", cursor: "pointer"
              }}
            >
              Auto-fill from Alerts
            </button>
            <button
              onClick={handleSend}
              disabled={sending || !message.trim()}
              style={{
                padding: "8px 20px", borderRadius: "8px", border: "none",
                background: "#0f172a", color: "#fff", fontSize: "13px",
                fontWeight: "600", cursor: sending || !message.trim() ? "not-allowed" : "pointer",
                opacity: sending || !message.trim() ? 0.6 : 1
              }}
            >
              {sending ? "Sending..." : sent ? "✓ Sent!" : "Send to Admin"}
            </button>
          </div>
          {sent && (
            <p style={{ fontSize: "13px", color: "#16a34a", marginTop: "8px", fontWeight: "500" }}>
              ✅ Notification sent to admin successfully!
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ExpiryAlerts;
