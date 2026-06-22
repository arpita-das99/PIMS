import axios from "axios";

const API_BASE = process.env.REACT_APP_API_URL || "http://localhost:8001/api";

const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Staff sends notification to admin
export const sendNotification = async (payload) => {
  const res = await axios.post(`${API_BASE}/notifications`, payload, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

// Fetch notifications for a specific role (admin, distributor, staff)
export const getNotifications = async (targetRole = "admin") => {
  const res = await axios.get(`${API_BASE}/notifications`, {
    headers: getAuthHeaders(),
    params: { targetRole },
  });
  return res.data;
};

// Admin marks a notification as read
export const markNotificationRead = async (id) => {
  const res = await axios.patch(
    `${API_BASE}/notifications/${id}/read`,
    {},
    { headers: getAuthHeaders() }
  );
  return res.data;
};

// Mark all notifications as read (optionally for a role)
export const markAllNotificationsRead = async (targetRole) => {
  const res = await axios.patch(
    `${API_BASE}/notifications/read-all`,
    {},
    {
      headers: getAuthHeaders(),
      params: targetRole ? { targetRole } : {},
    }
  );
  return res.data;
};

// Delete a notification
export const deleteNotification = async (id) => {
  const res = await axios.delete(`${API_BASE}/notifications/${id}`, {
    headers: getAuthHeaders(),
  });
  return res.data;
};

