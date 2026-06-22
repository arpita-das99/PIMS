// Returns the effective admin ID for the logged-in user.
// Admins use their own _id; staff/cashier/inventory_staff use their adminId field.
const getAdminId = (user) => {
  if (user.role === "admin") return user._id;
  return user.adminId || null;
};

module.exports = getAdminId;
