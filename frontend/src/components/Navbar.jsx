import React, { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  ShoppingCart,
  User,
  LogOut,
  Home,
  Briefcase,
  Info,
  LayoutDashboard,
  Users,
  Calendar,
  MessageCircle,
  Mail, // Import added
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import ThemeToggle from "./ThemeToggle";

const Logo = () => (
  <div className="text-2xl font-black text-purple-700 dark:text-white tracking-tighter cursor-pointer">
    SERVORA
  </div>
);

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const { user, isAuthenticated, logout } = useAuth();
  const { cart } = useCart();

  const totalItems =
    cart?.items?.reduce((total, item) => total + (item.quantity || 1), 0) || 0;

  const navLinks = [
    { name: "Home", path: "/", icon: <Home size={18} /> },
    { name: "Services", path: "/services", icon: <Briefcase size={18} /> },
    { name: "MyBooking", path: "/dashboard/my-bookings", icon: <Calendar size={18} /> },
    { name: "About", path: "/about", icon: <Info size={18} /> },
    { name: "Team", path: "/our-team", icon: <Users size={18} /> },
  ];

  const linkClass = ({ isActive }) =>
    isActive
      ? "text-purple-700 dark:text-purple-400 font-bold border-b-2 border-purple-700 dark:border-purple-400 pb-1 flex items-center gap-2"
      : "text-gray-600 dark:text-gray-300 hover:text-purple-700 dark:hover:text-purple-400 font-semibold pb-1 flex items-center gap-2 transition-colors";

  return (
    <header className="bg-white/80 dark:bg-gray-950/80 backdrop-blur-lg sticky top-0 z-[100] border-b border-gray-200 dark:border-gray-800">
      {/* Container */}
      <div className="max-w-7xl mx-auto px-4 h-20 flex items-center justify-between gap-4">
        
        {/* GROUP 1: Logo */}
        <div onClick={() => navigate("/")} className="cursor-pointer shrink-0">
          <Logo />
        </div>

        {/* GROUP 2: Navigation Links */}
        <nav className="hidden lg:flex items-center gap-6 text-sm flex-1 justify-center">
          {navLinks.map((link) => (
            <NavLink key={link.path} to={link.path} className={linkClass}>
              {link.icon} {link.name}
            </NavLink>
          ))}
          
          {/* Vertical Divider */}
          <div className="h-6 w-[1px] bg-gray-300 dark:bg-gray-700 mx-2" />
          
          <NavLink to="/dashboard" className={linkClass}>
            <LayoutDashboard size={18} /> Dashboard
          </NavLink>
          <NavLink to="/admin" className={linkClass}>
            <User size={18} /> Admin
          </NavLink>
        </nav>

        {/* GROUP 3: Actions */}
        <div className="hidden lg:flex items-center gap-4 shrink-0">
          <ThemeToggle />
          
          <button
            onClick={() => navigate("/checkout")}
            className="relative text-gray-600 dark:text-gray-300 hover:text-purple-700 transition"
          >
            <ShoppingCart size={22} />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-purple-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {totalItems}
              </span>
            )}
          </button>

          {isAuthenticated ? (
            <div className="flex items-center gap-3">
              <button
                onClick={() => navigate("/dashboard/profile")}
                className="flex items-center gap-2 bg-gray-100 dark:bg-gray-800 px-3 py-2 rounded-lg text-sm font-bold"
              >
                <User size={16} /> {user?.name?.split(" ")[0] || "User"}
              </button>
              <button
                onClick={logout}
                className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition"
              >
                <LogOut size={18} />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <button onClick={() => navigate("/signin")} className="font-bold text-gray-700 dark:text-gray-200">
                Sign In
              </button>
              <button onClick={() => navigate("/signup")} className="bg-purple-700 text-white px-5 py-2 rounded-lg font-bold hover:bg-purple-800 transition">
                Sign Up
              </button>
            </div>
          )}
        </div>

        {/* MOBILE TOGGLE */}
        <button className="lg:hidden p-2 text-gray-700 dark:text-white" onClick={() => setOpen(!open)}>
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* MOBILE MENU */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0 }}
            animate={{ height: "auto" }}
            exit={{ height: 0 }}
            className="lg:hidden overflow-hidden bg-white dark:bg-gray-950 border-b"
          >
            <div className="p-6 flex flex-col gap-4">
              {navLinks.map((link) => (
                <NavLink key={link.path} to={link.path} className={linkClass} onClick={() => setOpen(false)}>
                  {link.icon} {link.name}
                </NavLink>
              ))}
              <NavLink to="/dashboard" className={linkClass} onClick={() => setOpen(false)}>
                <LayoutDashboard size={18} /> Dashboard
              </NavLink>
              <NavLink to="/admin" className={linkClass} onClick={() => setOpen(false)}>
                <User size={18} /> Admin
              </NavLink>
              
              <div className="pt-4 border-t border-gray-200 dark:border-gray-800 flex justify-between items-center">
                <ThemeToggle />
                {!isAuthenticated ? (
                  <div className="flex gap-2">
                    <button onClick={() => { navigate("/signin"); setOpen(false); }} className="text-gray-700 dark:text-gray-200 font-bold">Sign In</button>
                    <button onClick={() => { navigate("/signup"); setOpen(false); }} className="bg-purple-700 text-white px-4 py-2 rounded-lg font-bold">Sign Up</button>
                  </div>
                ) : (
                  <button onClick={() => { logout(); setOpen(false); }} className="text-red-500 flex items-center gap-2 font-bold">
                    <LogOut size={18} /> Logout
                  </button>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}