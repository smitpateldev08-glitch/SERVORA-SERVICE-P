import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Lock } from "lucide-react";
import toast from "react-hot-toast";
import API from "../services/api";

export default function ResetPassword() {
  const { token } = useParams(); // URL se token nikalne ke liye
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post(`/auth/reset-password/${token}`, { password });
      toast.success("Password updated successfully!");
      navigate("/signin");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid or expired token");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-6">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md space-y-4">
        <h2 className="text-2xl font-bold">Set New Password</h2>
        <div className="relative">
          <Lock className="absolute left-3 top-3.5 text-gray-400" size={18} />
          <input 
            type="password" 
            required 
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full pl-10 py-3 bg-gray-50 border rounded-xl"
            placeholder="Enter new password"
          />
        </div>
        <button disabled={loading} className="w-full bg-purple-700 text-white py-3 rounded-xl font-bold">
          {loading ? "Resetting..." : "Reset Password"}
        </button>
      </form>
    </div>
  );
}