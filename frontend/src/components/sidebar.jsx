import React from "react";
import { NavLink, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  PlusCircle,
  Server,
  Users,
  LogOut,
  CheckSquare,
  User,
  X,
  MessageCircle,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Sidebar({ mobileOpen, setMobileOpen }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  
  // Role check (LocalStorage se)
  const role = localStorage.getItem("role"); 

  // Menu items list
  const menuItems = [
    { name: "Dashboard", path: "/dashboard", icon: <LayoutDashboard size={18} />, adminOnly: false },
    { name: "My Bookings", path: "/dashboard/my-bookings", icon: <CheckSquare size={18} />, adminOnly: false },
    { name: "Chat Support", path: "/dashboard/chat", icon: <MessageCircle size={18} />, adminOnly: false },
    { name: "Profile Settings", path: "/dashboard/profile", icon: <User size={18} />, adminOnly: false },
    { name: "All Services", path: "/admin/services", icon: <Server size={18} />, adminOnly: true },
    { name: "Add Service", path: "/admin/create-service", icon: <PlusCircle size={18} />, adminOnly: true },
    { name: "Users & Providers", path: "/admin/users", icon: <Users size={18} />, adminOnly: true },
  ];

  return (
    <>
      {/* Mobile Overlay */}
      {mobileOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-20 md:hidden" 
          onClick={() => setMobileOpen(false)} 
        />
      )}

      {/* Sidebar Container */}
      <aside className={`fixed md:relative w-64 h-screen bg-gray-900 text-gray-300 border-r border-gray-800 shrink-0 z-30 transition-transform duration-300 ${mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}`}>
        <div className="flex flex-col h-full justify-between">
          <div className="p-6">
            {/* Sidebar Header */}
            <div className="flex justify-between items-center mb-8">
              <h2 
                className="text-xl font-black text-white cursor-pointer" 
                onClick={() => { navigate("/"); setMobileOpen(false); }}
              >
                SERVORA<span className="text-purple-500">PANEL</span>
              </h2>
              <button onClick={() => setMobileOpen(false)} className="md:hidden text-gray-400">
                <X size={20} />
              </button>
            </div>

            {/* Nav Links */}
            <nav className="space-y-1.5">
              {menuItems.map((item, index) => {
                // Admin access control logic
                if (item.adminOnly && role !== "admin") return null;

                return (
                  <NavLink
                    key={index}
                    to={item.path}
                    onClick={() => setMobileOpen(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                        isActive 
                          ? "bg-gray-700 text-white border-l-4 border-purple-500" 
                          : "hover:bg-gray-800"
                      }`
                    }
                  >
                    {item.icon} {item.name}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Logout Button Section */}
          <div className="p-4 border-t border-gray-800">
            <button
              onClick={() => { logout(); navigate("/signin"); }}
              className="w-full flex items-center gap-3 px-4 py-3 text-sm font-semibold text-rose-400 hover:bg-rose-950/30 rounded-xl transition-colors"
            >
              <LogOut size={18} /> Logout
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}