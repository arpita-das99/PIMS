import React, { useEffect, useState } from "react"
import { Bell, AlertTriangle, Clock, CheckCircle, Trash2, RefreshCw, Send } from "lucide-react"
import "./StaffNotifications.css"
import { toast } from "sonner";
import {
  getNotifications,
  markNotificationRead,
  deleteNotification,
  markAllNotificationsRead,
  sendNotification,
} from "../../../services/notificationService"

const typeConfig = {
  expiry: { label: "Expiry Alert", cls: "sn-expiry", icon: <Clock size={15} /> },
  low_stock: { label: "Low Stock", cls: "sn-lowstock", icon: <AlertTriangle size={15} /> },
  alert: { label: "Alert", cls: "sn-alert", icon: <AlertTriangle size={15} /> },
  general: { label: "General", cls: "sn-general", icon: <Bell size={15} /> },
  restock: { label: "Restock", cls: "sn-restock", icon: <Bell size={15} /> },
}

const StaffNotifications = () => {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("All")
  // Message to admin form
  const [msg, setMsg] = useState("")
  const [msgType, setMsgType] = useState("general")
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const fetchNotifs = async () => {
    setLoading(true)
    try {
      const data = await getNotifications("staff")
      setNotifications(data)
    } catch (err) {
      console.error(err)
      toast.error("Unable to load notifications. Please refresh and try again.");
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchNotifs() }, [])

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id)
      setNotifications(prev => prev.map(n => n._id === id ? { ...n, read: true } : n))
    } catch (err) {
      console.error(err);
      toast.error("Couldn't mark the notification as read. Please try again.");
    }
  }

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id)
      setNotifications(prev => prev.filter(n => n._id !== id))
      toast.success("Notification deleted");
    } catch (err) {
      console.error(err);
      toast.error("Couldn't delete the notification. Please try again.");
    }
  }

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead("staff")
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      toast.success("All notifications marked as read");
    } catch (err) {
      console.error(err);
      toast.error("Couldn't mark all notifications as read. Please try again.");
    }
  }

  const handleSendMsg = async () => {
    if (!msg.trim()) return
    setSending(true)
    try {
      await sendNotification({
        message: msg,
        type: msgType,
        senderName: "Staff Member",
        targetRole: "admin",
        senderRole: "staff",
      })
      toast.success("Message sent to admin")
      setSent(true)
      setMsg("")
      setTimeout(() => setSent(false), 3000)
    } catch (err) {
      console.error(err);
      toast.error("Couldn't send the notification. Please try again.");
    }
    finally { setSending(false) }
  }

  const filtered = filter === "All"
    ? notifications
    : filter === "Unread"
    ? notifications.filter(n => !n.read)
    : notifications.filter(n => n.type === filter)

  const unreadCount = notifications.filter(n => !n.read).length
  
  return (
    <div className="staff-notif">
      <div className="sn-header">
        <div>
          <p className="sn-subtitle">Expiry alerts, low stock warnings, and system notifications</p>
        </div>
        <div className="sn-header-actions">
          <button className="sn-btn-secondary" onClick={fetchNotifs}><RefreshCw size={14} /> Refresh</button>
          {unreadCount > 0 && (
            <button className="sn-btn-markall" onClick={handleMarkAllRead}><CheckCircle size={14} /> Mark All Read</button>
          )}
        </div>
      </div>

      {/* Message Admin Box */}
      <div className="sn-msg-box">
        <h4 className="sn-msg-title"><Send size={14} /> Send Message to Admin</h4>
        <div className="sn-msg-row">
          <select className="sn-msg-type" value={msgType} onChange={e => setMsgType(e.target.value)}>
            <option value="general">General</option>
            <option value="restock">Restock Request</option>
            <option value="alert">Alert</option>
            <option value="info">Info</option>
          </select>
          <input
            className="sn-msg-input"
            placeholder="Type your message to admin..."
            value={msg}
            onChange={e => setMsg(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSendMsg()}
          />
          <button className="sn-msg-send" onClick={handleSendMsg} disabled={sending || !msg.trim()}>
            <Send size={14} /> {sending ? "Sending..." : "Send"}
          </button>
        </div>
        {sent && <p className="sn-msg-sent">✓ Message sent to admin successfully!</p>}
      </div>

      {/* Tabs */}
      <div className="sn-tabs">
        {["All", "Unread", "expiry", "low_stock", "general"].map(tab => (
          <button
            key={tab}
            className={`sn-tab ${filter === tab ? "active" : ""}`}
            onClick={() => setFilter(tab)}
          >
            {tab === "expiry" ? "Expiry Alerts" : tab === "low_stock" ? "Low Stock" : tab}
            {tab === "Unread" && unreadCount > 0 && <span className="sn-badge">{unreadCount}</span>}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="sn-list-card">
        {loading ? (
          <div className="sn-empty">Loading alerts...</div>
        ) : filtered.length === 0 ? (
          <div className="sn-empty">
            <Bell size={32} color="#cbd5e1" />
            <p>No alerts found.</p>
          </div>
        ) : (
          filtered.map(notif => {
            const cfg = typeConfig[notif.type] || typeConfig.general
            return (
              <div key={notif._id} className={`sn-item ${!notif.read ? "unread" : ""} ${notif.type === "expiry" ? "sn-item-expiry" : notif.type === "low_stock" ? "sn-item-lowstock" : ""}`}>
                <div className="sn-item-left">
                  <div className={`sn-icon-wrap ${cfg.cls}`}>{cfg.icon}</div>
                  <div className="sn-item-body">
                    <div className="sn-item-top">
                      <span className="sn-sender">{notif.senderName}</span>
                      <span className={`sn-type-badge ${cfg.cls}`}>{cfg.label}</span>
                      {!notif.read && <span className="sn-unread-dot" />}
                    </div>
                    <p className="sn-message">{notif.message}</p>
                    <span className="sn-time">{new Date(notif.createdAt).toLocaleString("en-IN")}</span>
                  </div>
                </div>
                <div className="sn-item-actions">
                  {!notif.read && (
                    <button className="sn-action-btn sn-read-btn" title="Mark as read" onClick={() => handleMarkRead(notif._id)}>
                      <CheckCircle size={14} />
                    </button>
                  )}
                  <button className="sn-action-btn sn-delete-btn" title="Delete" onClick={() => handleDelete(notif._id)}>
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            )
          })
        )}
      </div>
    </div>
  )
}

export default StaffNotifications
