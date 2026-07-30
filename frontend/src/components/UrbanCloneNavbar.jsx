import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { Menu, X, ShoppingCart, User } from "lucide-react"; // Icons
import { useAuth } from "../context/AuthContext"; // Auth context hook
import { useCart } from "../context/CartContext"; // Cart context hook

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  // Context se real-time data nikala
  const { user, logout } = useAuth();
  const { cart } = useCart();

  // Role ke liye state aur localStorage ka backup setup
  const currentRole = user?.role || localStorage.getItem("role");

  // Cart me kitne total items hain unko count karne ke liye
  const totalItems =
    cart?.items?.reduce((total, item) => total + item.quantity, 0) || 0;

  const handleLogout = () => {
    logout(); // Context ka logout function jo state aur storage dono saaf karega
    navigate("/signin");
  };

  const linkClass = ({ isActive }) =>
    isActive
      ? "text-purple-600 font-semibold flex items-center gap-1 transition-colors"
      : "text-gray-700 hover:text-purple-600 flex items-center gap-1 transition-colors";

  return (
    <nav className="bg-white shadow-md px-6 py-4 sticky top-0 z-50">
      <div className="flex justify-between items-center">
        {/* Logo */}
        <h1
          onClick={() => navigate("/")}
          className="text-2xl font-bold text-purple-600 cursor-pointer"
        >
          servora
        </h1>

        {/* Desktop Menu */}
        <div className="hidden md:flex items-center space-x-6">
          <NavLink to="/" className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/about" className={linkClass}>
            About
          </NavLink>
          <NavLink to="/contact" className={linkClass}>
            Contact
          </NavLink>

          {/* Dynamic Routes Based on User Role */}
          {user && (
            <>
              {currentRole === "admin" ? (
                <NavLink to="/admin/dashboard" className={linkClass}>
                  Admin Panel
                </NavLink>
              ) : currentRole === "provider" ? (
                <NavLink to="/provider-bookings" className={linkClass}>
                  Provider Panel
                </NavLink>
              ) : (
                <>
                  <NavLink to="/dashboard" className={linkClass}>
                    Dashboard
                  </NavLink>
                  <NavLink to="/my-bookings" className={linkClass}>
                    My Bookings
                  </NavLink>
                </>
              )}
            </>
          )}

          {/* 🛒 Shopping Cart Icon (Desktop) */}
          <div
            onClick={() => navigate("/checkout")}
            className="relative cursor-pointer text-gray-700 hover:text-purple-600 transition-colors"
          >
            <ShoppingCart size={24} />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-purple-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold animate-bounce">
                {totalItems}
              </span>
            )}
          </div>

          {/* Auth Conditional UI */}
          {!user ? (
            <>
              <NavLink to="/signin" className={linkClass}>
                signin
              </NavLink>
              <NavLink to="/signin" className={linkClass}>
                signin
              </NavLink>
            </>
          ) : (
            <div className="flex items-center space-x-4">
              {/* User Greeting */}
              <span className="text-gray-600 flex items-center gap-1 bg-gray-100 px-3 py-1 rounded-full text-sm font-medium">
                <User size={16} className="text-purple-600" />
                {user.name || "User"}
              </span>
              <button
                onClick={handleLogout}
                className="text-red-500 hover:text-red-700 font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          )}
        </div>

        {/* Mobile Button Area */}
        <div className="md:hidden flex items-center space-x-4">
          {/* 🛒 Shopping Cart Icon (Mobile View) */}
          <div
            onClick={() => {
              navigate("/checkout");
              setOpen(false);
            }}
            className="relative cursor-pointer text-gray-700"
          >
            <ShoppingCart size={24} />
            {totalItems > 0 && (
              <span className="absolute -top-2 -right-2 bg-purple-600 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                {totalItems}
              </span>
            )}
          </div>

          <button onClick={() => setOpen(!open)} className="text-gray-700">
            {open ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden mt-4 flex flex-col space-y-4 border-t pt-4">
          <NavLink to="/" className={linkClass} onClick={() => setOpen(false)}>
            Home
          </NavLink>
          <NavLink
            to="/about"
            className={linkClass}
            onClick={() => setOpen(false)}
          >
            About
          </NavLink>
          <NavLink
            to="/contact"
            className={linkClass}
            onClick={() => setOpen(false)}
          >
            Contact
          </NavLink>

          {user && (
            <>
              {currentRole === "admin" ? (
                <NavLink
                  to="/admin/dashboard"
                  className={linkClass}
                  onClick={() => setOpen(false)}
                >
                  Admin Panel
                </NavLink>
              ) : currentRole === "provider" ? (
                <NavLink
                  to="/provider-bookings"
                  className={linkClass}
                  onClick={() => setOpen(false)}
                >
                  Provider Panel
                </NavLink>
              ) : (
                <>
                  <NavLink
                    to="/dashboard"
                    className={linkClass}
                    onClick={() => setOpen(false)}
                  >
                    Dashboard
                  </NavLink>
                  <NavLink
                    to="/my-bookings"
                    className={linkClass}
                    onClick={() => setOpen(false)}
                  >
                    My Bookings
                  </NavLink>
                </>
              )}
            </>
          )}

          {!user ? (
            <>
              <NavLink
                to="/signin"
                className={linkClass}
                onClick={() => setOpen(false)}
              >
                signin
              </NavLink>
              <NavLink
                to="/signin"
                className={linkClass}
                onClick={() => setOpen(false)}
              >
                signin
              </NavLink>
            </>
          ) : (
            <div className="flex flex-col space-y-2 pt-2 border-t border-gray-100">
              <span className="text-gray-500 text-sm flex items-center gap-1">
                <User size={14} className="text-purple-600" />
                Logged in as:{" "}
                <b className="text-gray-700">{user.name || "User"}</b>
              </span>
              <button
                onClick={() => {
                  handleLogout();
                  setOpen(false);
                }}
                className="text-left text-red-500 font-medium transition-colors"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
