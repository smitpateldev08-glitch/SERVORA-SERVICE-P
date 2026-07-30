import React from "react";
import { Navigate, useLocation, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { toast } from "react-hot-toast";

const ProtectedRoute = ({ adminOnly = false }) => {
  const { user, loading, isAuthenticated } = useAuth();
  const location = useLocation();

  // 1. DEVELOPMENT BYPASS (Development mode mein development speed badhane ke liye)
  if (import.meta.env.DEV) {
    return <Outlet />;
  }

  // 2. LOADING STATE (Jab tak Auth check ho raha hai, blank screen ke bajaye loader dikhaye)
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen bg-gray-50">
        <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // 3. AUTH CHECK (Agar user logged in nahi hai)
  // 'state' pass kiya hai taaki login ke baad user wahi navigate ho jaye jahan wo jana chahta tha
  if (!isAuthenticated) {
    return <Navigate to="/signin" state={{ from: location }} replace />;
  }

  // 4. ROLE-BASED ACCESS CONTROL (Sirf Admin access)
  if (adminOnly && user?.role !== "admin") {
    toast.error("Access Denied: Admin privileges required.");
    return <Navigate to="/" replace />;
  }

  // 5. SUCCESS (Sab sahi hai, route render karo)
  return <Outlet />;
};

export default ProtectedRoute;