import React, { useState } from "react";
import { Outlet, Link } from "react-router-dom"; // Link add kiya
import { Menu, LogOut, Bell, MessageCircle, LayoutDashboard, User, Calendar } from "lucide-react";
import Sidebar from "../components/Sidebar"; 

export default function DashboardLayout() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 flex font-sans">
      
      {/* Sidebar - Aapka existing Sidebar component */}
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />

      {/* Main Content Wrapper */}
      <div className="flex-1 flex flex-col min-w-0 h-screen">
        
        {/* Header */}
        <header className="h-16 bg-white border-b border-gray-100 flex items-center justify-between px-6 shrink-0 shadow-sm sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <Menu size={20} />
            </button>
            <h1 className="text-sm font-black text-gray-900 tracking-tight uppercase">
              Dashboard
            </h1>
          </div>

          <div className="flex items-center gap-4">
            <button className="text-gray-400 hover:text-purple-600 transition">
              <Bell size={20} />
            </button>
            <div className="flex items-center gap-3 border-l pl-4">
              <div className="text-right hidden sm:block">
                <p className="text-xs font-black text-gray-900">MARTIN</p>
                <p className="text-[10px] text-gray-400 font-bold uppercase">Admin</p>
              </div>
              <button
                className="w-9 h-9 bg-gray-100 text-gray-600 rounded-full flex items-center justify-center hover:bg-red-50 hover:text-red-600 transition-colors"
                title="Logout"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* Dynamic Content Area */}
        <main className="flex-1 overflow-y-auto p-6 md:p-8 bg-gray-50">
          {/* Outlet yahan nested routes (Profile, Bookings, Chat) ko render karega */}
          <Outlet /> 
        </main>
      </div>
    </div>
  );
}