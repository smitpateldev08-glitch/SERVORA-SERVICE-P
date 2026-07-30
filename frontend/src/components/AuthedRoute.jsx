import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../Context/AuthContext";

export default function AuthedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  // 1. Loading state handle karein:
  // Jab tak authentication verify ho raha hai, tab tak spinner dikhayein.
  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="w-10 h-10 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  // 2. Auth Check:
  // Agar user logged in hai, toh outlet (children) render karein,
  // warna signin page par bhej dein aur current location save karein (taaki signin ke baad wahi wapas aa sake).
  return user ? (
    <Outlet />
  ) : (
    <Navigate to="/signin" state={{ from: location }} replace />
  );
}
