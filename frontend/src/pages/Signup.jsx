import React, { useState } from "react";
import { Mail, Lock, User, Phone, Briefcase, ArrowRight, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import API from "../services/api"; // Centralized Axios instance

export default function Signup() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    role: "customer" // Backend friendly values
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const validate = () => {
    if (formData.fullName.length < 3) return "Name must be at least 3 characters";
    if (formData.phone.length < 10) return "Enter a valid 10-digit phone number";
    if (formData.password.length < 8) return "Password must be at least 8 characters";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const error = validate();
    if (error) {
      toast.error(error);
      return;
    }

    setLoading(true);
    try {
      // Using API instance instead of direct axios
      await API.post("/auth/signup", formData);
      toast.success("Account created successfully!");
      navigate("/signin");
    } catch (err) {
      console.error("Signup error:", err);
      toast.error(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl p-8 md:p-12 shadow-xl border border-gray-100">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Create Account</h1>
          <p className="text-gray-500 mt-2">Join <span className="text-purple-700 font-bold">Servora</span> to get started.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Full Name */}
          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 text-gray-400" size={18} />
              <input 
                name="fullName" type="text" required onChange={handleChange}
                placeholder="John Doe" disabled={loading}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-600 focus:bg-white transition-all" 
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-3.5 text-gray-400" size={18} />
              <input 
                name="email" type="email" required onChange={handleChange}
                placeholder="smith@test.com" disabled={loading}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-600 focus:bg-white transition-all" 
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Phone Number</label>
            <div className="relative">
              <Phone className="absolute left-3.5 top-3.5 text-gray-400" size={18} />
              <input 
                name="phone" type="tel" required onChange={handleChange}
                placeholder="+91 98765 43210" disabled={loading}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-600 focus:bg-white transition-all" 
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Secure Password</label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-3.5 text-gray-400" size={18} />
              <input 
                name="password" 
                type={showPassword ? "text" : "password"} 
                required 
                onChange={handleChange}
                placeholder="••••••••" 
                disabled={loading}
                className="w-full pl-11 pr-11 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-600 focus:bg-white transition-all" 
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3.5 text-gray-400 hover:text-purple-600"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          {/* Role Selection */}
          <div>
            <label className="block text-xs font-black text-gray-400 uppercase tracking-wider mb-2">Register As</label>
            <div className="relative">
              <Briefcase className="absolute left-3.5 top-3.5 text-gray-400" size={18} />
              <select 
                name="role" onChange={handleChange} disabled={loading}
                className="w-full pl-11 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-purple-600 focus:bg-white transition-all cursor-pointer"
              >
                <option value="customer">Customer</option>
                <option value="provider">Provider</option>
              </select>
            </div>
          </div>

          {/* Terms & Conditions Checkbox */}
          <div className="flex items-center">
            <input type="checkbox" id="terms" required className="w-4 h-4 text-purple-600 border-gray-300 rounded focus:ring-purple-500" />
            <label htmlFor="terms" className="ml-2 text-sm text-gray-600">
              I agree to the <a href="/terms" className="text-purple-700 font-bold hover:underline">Terms & Conditions</a>
            </label>
          </div>

          <button 
            type="submit" disabled={loading}
            className="w-full bg-purple-700 hover:bg-purple-800 text-white font-black py-4 rounded-xl flex items-center justify-center gap-2 transition-all shadow-lg shadow-purple-100 mt-2 disabled:bg-purple-400"
          >
            {loading ? "Creating Account..." : <>Sign Up <ArrowRight size={18} /></>}
          </button>
        </form>

        <p className="text-center text-sm text-gray-500 mt-6">
          Already have an account? 
          <button onClick={() => navigate("/signin")} className="text-purple-700 font-bold ml-1 hover:underline">Sign In</button>
        </p>
      </div>
    </div>
  );
}