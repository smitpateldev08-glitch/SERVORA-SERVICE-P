  import React from "react";
  import { Navigate } from "react-router-dom";
  import { useAuth } from "../context/AuthContext"; // Aapka AuthContext yahan import karein

  const PrivateRoute = ({ children }) => {
    const { user, loading } = useAuth();

    // Agar abhi bhi auth check ho raha hai, toh loader dikhayein
    if (loading) {
      return <div>Loading...</div>;
    }

    // Agar user nahi hai, toh signin page par bhej dein
    return user ? children : <Navigate to="/signin" />;
  };

  export default PrivateRoute;
