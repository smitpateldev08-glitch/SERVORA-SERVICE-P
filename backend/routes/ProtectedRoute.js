  import { Navigate } from "react-router-dom";
  import { useAuth } from "../Context/AuthContext";

  const AuthedRoute = ({ children, allowedRoles }) => {
    const { user, loading } = useAuth();

    if (loading) return <div>Loading...</div>; // Prevent flickering

    if (!user) {
      return <Navigate to="/signin" replace />;
    }

    if (allowedRoles && !allowedRoles.includes(user.role)) {
      return <Navigate to="/" replace />; // Unauthorized access
    }

    return children;
  };

  export default AuthedRoute;
