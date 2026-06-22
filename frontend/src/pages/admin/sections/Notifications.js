import React, { useEffect, useState } from "react";
import { Bell, CheckCircle, Trash2, RefreshCw } from "lucide-react";
import "./Notifications.css";
import { toast } from "sonner";
import {
  getNotifications,
  markNotificationRead,
  deleteNotification,
  markAllNotificationsRead,
} from "../../../services/notificationService";

const typeClasses = {
  restock: "notif-type-restock",
  alert: "notif-type-alert",
  info: "notif-type-info",
  general: "notif-type-general",
};

const typeLabels = {
  restock: "Restock",
  alert: "Alert",
  info: "Info",
  general: "General",
};

const Notifications = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const data = await getNotifications();
      setNotifications(data);
    } catch (error) {
      console.error(error);
      toast.error("Unable to load notifications. Please refresh and try again.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkRead = async (id) => {
    try {
      await markNotificationRead(id);
      setNotifications((prev) =>
        prev.map((n) => (n._id === id ? { ...n, read: true } : n))
      );
    } catch (error) {
      console.error(error);
      toast.error("Couldn't mark the notification as read. Please try again.");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteNotification(id);
      setNotifications((prev) => prev.filter((n) => n._id !== id));
      toast.success("Notification deleted");
    } catch (error) {
      console.error(error);
      toast.error("Couldn't delete the notification. Please try again.");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
      toast.success("All notifications marked as read");
    } catch (error) {
      console.error(error);
      toast.error("Couldn't mark all notifications as read. Please try again.");
    }
  };

  const filtered =
    filter === "All"
      ? notifications
      : filter === "Unread"
      ? notifications.filter((n) => !n.read)
      : notifications.filter((n) => n.type === filter.toLowerCase());

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="notifications-page">
      {/* HEADER */}
      <div className="notif-header">
        <div>
          <p className="page-label">NOTIFICATIONS</p>
          <p className="notif-subtitle">
            Messages and alerts from pharmacy staff
          </p>
        </div>
        <div className="notif-header-actions">
          <button className="notif-refresh-btn" onClick={fetchNotifications}>
            <RefreshCw size={14} /> Refresh
          </button>
          {unreadCount > 0 && (
            <button className="notif-markall-btn" onClick={handleMarkAllRead}>
              <CheckCircle size={14} /> Mark All Read
            </button>
          )}
        </div>
      </div>
          

      {/* FILTER TABS */}
      <div className="notif-tabs">
        {["All", "Unread", "Restock", "Alert", "Info", "General"].map((tab) => (
          <button
            key={tab}
            className={`notif-tab ${filter === tab ? "active" : ""}`}
            onClick={() => setFilter(tab)}
          >
            {tab}
            {tab === "Unread" && unreadCount > 0 && (
              <span className="notif-badge">{unreadCount}</span>
            )}
          </button>
        ))}
      </div>

      {/* NOTIFICATIONS LIST */}
      <div className="notif-list-card">
        {loading ? (
          <div className="notif-empty">Loading notifications...</div>
        ) : filtered.length === 0 ? (
          <div className="notif-empty">
            <Bell size={32} color="#cbd5e1" />
            <p>No notifications found</p>
          </div>
        ) : (
          filtered.map((notif) => (
            <div
              key={notif._id}
              className={`notif-item ${!notif.read ? "unread" : ""}`}
            >
              <div className="notif-item-left">
                <div className="notif-icon-wrap">
                  <Bell size={16} />
                </div>
                <div className="notif-item-body">
                  <div className="notif-item-top">
                    <span className="notif-sender">
                      {notif.senderName || "Staff Member"}
                    </span>
                    <span
                      className={`notif-type-badge ${
                        typeClasses[notif.type] || typeClasses.general
                      }`}
                    >
                      {typeLabels[notif.type] || "General"}
                    </span>
                    {!notif.read && (
                      <span className="notif-unread-dot" />
                    )}
                  </div>
                  <p className="notif-message">{notif.message}</p>
                  <span className="notif-time">
                    {new Date(notif.createdAt).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
              <div className="notif-item-actions">
                {!notif.read && (
                  <button
                    className="notif-action-btn read-btn"
                    title="Mark as read"
                    onClick={() => handleMarkRead(notif._id)}
                  >
                    <CheckCircle size={14} />
                  </button>
                )}
                <button
                  className="notif-action-btn delete-btn"
                  title="Delete"
                  onClick={() => handleDelete(notif._id)}
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Notifications;
