import React, { useEffect, useState } from "react";
import "./LowStockAlerts.css";
import { getMedicines } from "../../../services/inventoryService";
import { sendNotification } from "../../../services/notificationService";
import { toast } from "sonner";

const LowStockAlerts = () => {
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

  const medicines = inventory
    .filter((item) => item.stock <= 20)
    .map((item) => ({
      name: item.name,
      category: item.category,
      current: item.stock,
      minimum: 20,
      status: item.stock === 0 ? "Critical" : "Low",
    }));

  const stats = [
    { title: "Low Stock Items", value: medicines.length },
    { title: "Critical Stock", value: medicines.filter((item) => item.status === "Critical").length },
    { title: "Pending Restocks", value: medicines.filter((item) => item.status === "Low").length },
    { title: "Out of Stock", value: inventory.filter((item) => item.stock === 0).length },
  ];

  const handleAutoFill = () => {
    const criticalItems = medicines.filter((m) => m.status === "Critical").map((m) => m.name);
    const lowItems = medicines.filter((m) => m.status === "Low").map((m) => m.name);
    let msg = "";
    if (criticalItems.length > 0) msg += `CRITICAL - Out of Stock: ${criticalItems.join(", ")}. `;
    if (lowItems.length > 0) msg += `Low Stock (need restock): ${lowItems.join(", ")}.`;
    setMessage(msg.trim() || "No low stock items currently.");
  };

  const handleSend = async () => {
    if (!message.trim()) return;
    setSending(true);
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");
      await sendNotification({
        message: message.trim(),
        type: "restock",
        senderName: user.name || "Staff Member",
        targetRole: "admin",
        senderRole: "staff",
      });
      toast.success("Restock alert sent to admin");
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
    <div className="low-stock-page">
      <div className="page-header">
        <div>
          <h1>Low Stock Alerts</h1>
          <p>Monitor medicines nearing minimum stock levels.</p>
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
            <h3>Low Stock Medicines</h3>
          </div>
          {medicines.length === 0 ? (
            <p style={{ padding: "20px", color: "#64748b", fontSize: "13px" }}>
              ✅ All medicines are sufficiently stocked.
            </p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Medicine</th>
                  <th>Category</th>
                  <th>Current</th>
                  <th>Minimum</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {medicines.map((item, index) => (
                  <tr key={index}>
                    <td>{item.name}</td>
                    <td>{item.category}</td>
                    <td>{item.current}</td>
                    <td>{item.minimum}</td>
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
            <h3>Alert Distribution</h3>
          </div>
          <div className="stock-chart-body">
            <div className="category-sales-list">
              {[
                { label: "Tablets", key: "Tablet", color: "bar-teal" },
                { label: "Injections", key: "Injection", color: "bar-amber" },
                { label: "Syrups", key: "Syrup", color: "bar-green" },
              ].map(({ label, key, color }) => {
                const count = medicines.filter((item) => item.category === key).length;
                const pct = medicines.length > 0 ? Math.round((count / medicines.length) * 100) : 0;
                return (
                  <div className="category-sale-row" key={key}>
                    <div className="category-sale-info">
                      <span>{label}</span>
                      <strong>{count} Items</strong>
                    </div>
                    <div className="category-sale-bar-wrap">
                      <div className={`category-sale-bar ${color}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
              <div className="category-sale-row">
                <div className="category-sale-info">
                  <span>Others</span>
                  <strong>
                    {medicines.filter((m) => !["Tablet", "Injection", "Syrup"].includes(m.category)).length} Items
                  </strong>
                </div>
                <div className="category-sale-bar-wrap">
                  <div className="category-sale-bar bar-indigo" style={{ width: "20%" }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* NOTIFY ADMIN PANEL */}
      <div className="notify-admin-card">
        <div className="card-header">
          <h3>📢 Notify Admin</h3>
          <p style={{ fontSize: "12px", color: "#64748b", marginTop: 2 }}>
            Send a restock request or message directly to the admin
          </p>
        </div>
        <div className="notify-body">
          <textarea
            className="notify-textarea"
            rows={3}
            placeholder="Type your message to admin (e.g. 'We need to restock Paracetamol and Insulin urgently')..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
          <div className="notify-actions">
            <button className="btn-autofill" onClick={handleAutoFill}>
              Auto-fill from Alerts
            </button>
            <button
              className="btn-send-notify"
              onClick={handleSend}
              disabled={sending || !message.trim()}
            >
              {sending ? "Sending..." : sent ? "✓ Sent!" : "Send to Admin"}
            </button>
          </div>
          {sent && (
            <p className="notify-success">✅ Notification sent to admin successfully!</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default LowStockAlerts;
