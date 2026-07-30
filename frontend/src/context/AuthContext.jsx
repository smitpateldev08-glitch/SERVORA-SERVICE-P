import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import API from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authView, setAuthView] = useState("signin");

  // Helper: Auth saaf karne ke liye (Logout aur Auth failure dono ke liye)
  const clearAuth = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  // Session Recovery: App load hote hi user verify karna
  const initAuth = useCallback(async (isMounted) => {
    const token = localStorage.getItem("token");
    
    if (!token) {
      setLoading(false);
      return;
    }

    try {
      // Header ab interceptor se handle ho raha hai, yahan zaroorat nahi hai
      const res = await API.get("/auth/me");
      
      if (isMounted.current) {
        const userData = res.data.data || res.data.user;
        setUser(userData);
        localStorage.setItem("user", JSON.stringify(userData));
      }
    } catch (err) {
      console.error("Session recovery failed:", err);
      if (isMounted.current) clearAuth();
    } finally {
      if (isMounted.current) setLoading(false);
    }
  }, [clearAuth]);

  useEffect(() => {
    const isMounted = { current: true };
    initAuth(isMounted);
    return () => { isMounted.current = false; };
  }, [initAuth]);

  // Login: State aur Storage update
  const signin = useCallback((userData, token) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    // Header ab interceptor se handle ho raha hai, yahan zaroorat nahi hai
    setUser(userData);
    setIsAuthModalOpen(false);
  }, []);

  // Logout: API call ke baad clearAuth
  const logout = useCallback(async () => {
    try {
      await API.post("/auth/logout");
    } catch (err) {
      console.error("Logout API failed, continuing locally...");
    } finally {
      clearAuth();
      window.location.href = "/signin"; // Redirect to signin page
    }
  }, [clearAuth]);

  const value = useMemo(() => ({
    user,
    loading,
    isAuthenticated: !!user,
    signin,
    logout,
    isAuthModalOpen,
    authView,
    openAuthModal: (type = "signin") => {
      setAuthView(type);
      setIsAuthModalOpen(true);
    },
    closeAuthModal: () => setIsAuthModalOpen(false),
  }), [user, loading, signin, logout, isAuthModalOpen, authView]);

  return (
    <AuthContext.Provider value={value}>
      {loading ? (
        <div className="flex justify-center items-center h-screen bg-gray-50">
          <div className="w-12 h-12 border-4 border-purple-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        children
      )}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used within an AuthProvider");
  return context;
};