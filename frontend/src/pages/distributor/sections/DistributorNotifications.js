import React, { useEffect, useState } from "react"
import { Bell, CheckCircle, Trash2, RefreshCw, ShoppingCart, Store } from "lucide-react"
import "./DistributorNotifications.css"
import { toast } from "sonner";
import {
  getNotifications,
  markNotificationRead,
  deleteNotification,
  markAllNotificationsRead,
} from "../../../services/notificationService"

const typeConfig = {
  pharmacy_request: { label: "Pharmacy Request", cls: "notif-dist-pharmacy", icon: <Store size={15} /> },
  order_request: { label: "Order Request", cls: "notif-dist-order", icon: <ShoppingCart size={15} /> },
  general: { label: "General", cls: "notif-dist-general", icon: <Bell size={15} /> },
  info: { label: "Info", cls: "notif-dist-info", icon: <Bell size={15} /> },
}

const DistributorNotifications = () => {
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState("All")
  const fetchNotifs = async () => {
    setLoading(true)
    try {
      const data = await getNotifications("distributor")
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
      await markAllNotificationsRead("distributor")
      setNotifications(prev => prev.map(n => ({ ...n, read: true })))
      toast.success("All notifications marked as read");
    } catch (err) {
      console.error(err);
      toast.error("Couldn't mark all notifications as read. Please try again.");
    }
  }

  const filtered = filter === "All"
    ? notifications
    : filter === "Unread"
    ? notifications.filter(n => !n.read)
    : notifications.filter(n => n.type === filter)

  const unreadCount = notifications.filter(n => !n.read).length
  
  return (
    <div className="dist-notifications">
      {/* Header */}
      <div className="dn-header">
        <div>
          <p className="dn-subtitle">Pharmacy requests and order alerts</p>
        </div>
        <div className="dn-header-actions">
          <button className="dn-btn-secondary" onClick={fetchNotifs}>
            <RefreshCw size={14} /> Refresh
          </button>
          {unreadCount > 0 && (
            <button className="dn-btn-markall" onClick={handleMarkAllRead}>
              <CheckCircle size={14} /> Mark All Read
            </button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="dn-tabs">
        {["All", "Unread", "pharmacy_request", "order_request"].map(tab => (
          <button
            key={tab}
            className={`dn-tab ${filter === tab ? "active" : ""}`}
            onClick={() => setFilter(tab)}
          >
            {tab === "pharmacy_request" ? "Pharmacy Requests"
              : tab === "order_request" ? "Order Requests"
              : tab}
            {tab === "Unread" && unreadCount > 0 && (
              <span className="dn-badge">{unreadCount}</span>
            )}
          </button>
        ))}
      </div>

      {/* Notification List */}
      <div className="dn-list-card">
        {loading ? (
          <div className="dn-empty">Loading notifications...</div>
        ) : filtered.length === 0 ? (
          <div className="dn-empty">
            <Bell size={32} color="#cbd5e1" />
            <p>No notifications yet.</p>
          </div>
        ) : (
          filtered.map(notif => {
            const cfg = typeConfig[notif.type] || typeConfig.general
            return (
              <div key={notif._id} className={`dn-item ${!notif.read ? "unread" : ""}`}>
                <div className="dn-item-left">
                  <div className={`dn-icon-wrap ${cfg.cls}`}>{cfg.icon}</div>
                  <div className="dn-item-body">
                    <div className="dn-item-top">
                      <span className="dn-sender">{notif.senderName}</span>
                      <span className={`dn-type-badge ${cfg.cls}`}>{cfg.label}</span>
                      {!notif.read && <span className="dn-unread-dot" />}
                    </div>
                    <p className="dn-message">{notif.message}</p>
                    <span className="dn-time">{new Date(notif.createdAt).toLocaleString("en-IN")}</span>
                  </div>
                </div>
                <div className="dn-item-actions">
                  {!notif.read && (
                    <button className="dn-action-btn dn-read-btn" title="Mark as read" onClick={() => handleMarkRead(notif._id)}>
                      <CheckCircle size={14} />
                    </button>
                  )}
                  <button className="dn-action-btn dn-delete-btn" title="Delete" onClick={() => handleDelete(notif._id)}>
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

export default DistributorNotifications
