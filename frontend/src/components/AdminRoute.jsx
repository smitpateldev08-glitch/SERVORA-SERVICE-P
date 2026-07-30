import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

/**
 * AdminRoute Component
 * Protection level:
 * 1. Checks if loading (Auth context validation)
 * 2. Redirects to /signin if user is not authenticated
 * 3. Redirects to / if user is authenticated but not an admin
 */
export default function AdminRoute() {
  const { user, loading } = useAuth();

  // 1. Loading State: Wait for Auth verification from API
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-700"></div>
      </div>
    );
  }

  // 2. Authentication & Authorization Check
  // Agar user nahi hai -> /signin
  // Agar user hai par admin nahi hai -> / (Home)
  if (!user || user.role !== "admin") {
    return <Navigate to={!user ? "/signin" : "/"} replace />;
  }

  // 3. Authorized: Render the children routes
  return <Outlet />;
}
