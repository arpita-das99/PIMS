import { Routes, Route, Navigate } from "react-router-dom";
import Home from "../pages/Home";
import Login from "../pages/auth/Login";
import Register from "../pages/auth/Register";
import AdminDashboard from "../pages/admin/AdminDashboard";
import StaffDashboard from "../pages/staff/StaffDashboard";
import DistributorDashboard from "../pages/distributor/DistributorDashboard";


// Protect routes: redirect to /login if not authenticated or wrong role
const PrivateRoute = ({ element, allowedRoles }) => {
  const token = localStorage.getItem("token");
  let user = null;
  try {
    user = JSON.parse(localStorage.getItem("user") || "null");
  } catch {
    return <Navigate to="/login" replace />;
  }
  if (!token || !user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/login" replace />;
  return element;
};

const AppRoutes = () => {
  return (
    <div>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/admin"
          element={<PrivateRoute element={<AdminDashboard />} allowedRoles={["admin"]} />}
        />
        <Route
          path="/staff"
          element={<PrivateRoute element={<StaffDashboard />} allowedRoles={["staff", "cashier", "inventory_staff"]} />}
        />
        <Route
          path="/distributor"
          element={<PrivateRoute element={<DistributorDashboard />} allowedRoles={["distributor"]} />}
        />
    
        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </div>
  );
};

export default AppRoutes;
