import React, { useState } from "react";
import { Mail, ArrowRight } from "lucide-react";
import toast from "react-hot-toast";
import API from "../services/api"; // Tumhara base API instance

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await API.post("/auth/forgot-password", { email });
      toast.success("Password reset link sent to your email!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center p-6">
      <form onSubmit={handleSubmit} className="bg-white p-8 rounded-3xl shadow-xl w-full max-w-md space-y-4">
        <h2 className="text-2xl font-bold">Forgot Password</h2>
        <p className="text-gray-500 text-sm">Enter your email to receive a reset link.</p>
        
        <div className="relative">
          <Mail className="absolute left-3 top-3.5 text-gray-400" size={18} />
          <input 
            type="email" 
            required 
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full pl-10 py-3 bg-gray-50 border rounded-xl"
            placeholder="name@company.com"
          />
        </div>
        
        <button disabled={loading} className="w-full bg-purple-700 text-white py-3 rounded-xl font-bold">
          {loading ? "Sending..." : "Send Reset Link"}
        </button>
      </form>
    </div>
  );
}