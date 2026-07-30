import React, { useState } from "react";
import { useNavigate, NavLink, useLocation } from "react-router-dom";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import API from "../services/api";
import { useAuth } from "../context/AuthContext";
import ErrorMessage from "../components/ErrorMessage"; 

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth(); 

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(""); // Error state add ki

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(""); // Purana error reset kiya
    
    if (!formData.email || !formData.password) {
      toast.error("Kripya saare fields bharein!");
      return;
    }

    setLoading(true);
    try {
      const res = await API.post("/auth/signin", formData);
      const { user, token } = res.data;

      if (token && user) {
        login(user, token);
        toast.success("Welcome Back!");

        const from =
          location.state?.from?.pathname ||
          (user.role === "admin" ? "/admin/dashboard" : "/my-bookings");

        navigate(from, { replace: true });
      }
    } catch (err) {
      console.error("Login error:", err);
      const errorMessage =
        err.response?.data?.message || "Invalid credentials. Please try again.";
      setError(errorMessage); // UI mein error dikhane ke liye
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center bg-purple-50/40 px-6 py-12">
      <div className="bg-white p-8 md:p-10 rounded-3xl border border-gray-100 shadow-xl max-w-md w-full space-y-6">
        <div className="text-center space-y-2">
          <h2 className="text-3xl font-black text-gray-950 tracking-tight">
            Welcome Back
          </h2>
          <p className="text-sm text-gray-500 font-medium">
            Login to access your dashboard on{" "}
            <span className="font-semibold text-purple-600">Servora</span>.
          </p>
        </div>

        {/* Error Message Component Integration */}
        <ErrorMessage message={error} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Email Address
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
                <Mail size={18} />
              </span>
              <input
                name="email"
                type="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="name@company.com"
                disabled={loading}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-600 focus:bg-white transition-all text-sm text-gray-800 font-medium disabled:opacity-60"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold uppercase tracking-wider text-gray-400">
              Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-gray-400">
                <Lock size={18} />
              </span>
              <input
                name="password"
                type={showPassword ? "text" : "password"}
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                disabled={loading}
                className="w-full pl-11 pr-11 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-600 focus:bg-white transition-all text-sm text-gray-800 font-medium disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-gray-400 hover:text-purple-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="text-right">
            <NavLink
              to="/forgot-password"
              className="text-purple-700 text-xs font-bold hover:underline"
            >
              Forgot Password?
            </NavLink>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-purple-700 hover:bg-purple-800 text-white font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-100 text-sm mt-2 disabled:bg-purple-400"
          >
            {loading ? (
              "Authenticating..."
            ) : (
              <>
                Sign In <ArrowRight size={16} />
              </>
            )}
          </button>
        </form>

        <div className="text-center pt-2 border-t border-gray-100">
          <p className="text-xs text-gray-500 font-semibold">
            Don't have an account?{" "}
            <NavLink
              to="/signup"
              className="text-purple-700 hover:underline font-bold"
            >
              Register now
            </NavLink>
          </p>
        </div>
      </div>
    </div>
  );
}