import React, { useEffect, Suspense, lazy } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

// Context Provider
import { ServiceProvider } from './context/ServiceContext';

// Socket and Core Components
import { socket, connectSocket } from "./socket.js";
import ErrorBoundary from "./components/ErrorBoundary";
import LoadingSpinner from "./components/LoadingSpinner";
import ScrollToTop from "./components/ScrollToTop";
import ProtectedRoute from "./components/ProtectedRoute";
import ServiceModal from './components/ServiceModal';

// Layouts
import MainLayout from "./layout/MainLayout";
import DashboardLayout from "./layout/DashboardLayout";
import AdminLayout from "./components/AdminLayout";

// Auth Pages
import Signin from "./pages/Signin";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";

// Policy Pages
import PrivacyPolicy from './pages/PrivacyPolicy';
import TermsAndConditions from './pages/TermsAndConditions';

// Contact Page
import Contact from './pages/Contact';

/**
 * Helper Function: Lazy loading with error boundary handling
 */
const safeLazy = (importFn) => lazy(() => importFn().catch(err => {
  console.error("Lazy load error:", err);
  return { default: () => <div className="p-10 text-red-500">Component Load Error!</div> };
}));

// Lazy Loaded Pages
const Home = safeLazy(() => import("./pages/Home"));
const About = safeLazy(() => import("./pages/About"));
const OurTeam = safeLazy(() => import("./pages/OurTeam"));
const ServicesPage = safeLazy(() => import("./pages/ServicesPage"));
const WishlistPage = safeLazy(() => import("./pages/WishlistPage"));
const CartPage = safeLazy(() => import("./pages/CartPage"));
const ServiceDetail = safeLazy(() => import("./pages/ServiceDetail"));
const BookingForm = safeLazy(() => import("./pages/BookingForm"));
const BookingDetails = safeLazy(() => import("./pages/BookingDetails"));
const Checkout = safeLazy(() => import("./pages/Checkout"));
const BookingSuccess = safeLazy(() => import("./pages/BookingSuccess"));
const MyBookings = safeLazy(() => import("./pages/MyBookings"));
const UserDashboard = safeLazy(() => import("./pages/UserDashboard"));
const Profile = safeLazy(() => import("./pages/Profile"));
const CategoryPage = safeLazy(() => import("./pages/CategoryPage"));
const ChatPage = safeLazy(() => import("./pages/ChatPage"));

// Admin Components
const AdminDashboard = safeLazy(() => import("./components/AdminDashboard"));
const AllServices = safeLazy(() => import("./pages/admin/AllServices"));
const UsersList = safeLazy(() => import("./pages/admin/UsersPage"));
const CreateService = safeLazy(() => import("./pages/admin/CreateService"));

export default function App() {
  
  useEffect(() => {
    // 1. Socket Auto-connect logic
    const token = localStorage.getItem("token");
    if (token) {
      connectSocket(token);
    }

    // 2. Connection Listener
    const onConnect = () => console.log("🚀 Socket Connected! ID:", socket.id);
    socket.on("connect", onConnect);
    
    // 3. Cleanup
    return () => {
      socket.off("connect", onConnect);
      socket.disconnect();
    };
  }, []);

  return (
    <ServiceProvider>
      <ErrorBoundary>
        <ScrollToTop />
        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            {/* Public Routes inside MainLayout */}
            <Route element={<MainLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/our-team" element={<OurTeam />} />
              <Route path="/services" element={<ServicesPage />} />
              <Route path="/wishlist" element={<WishlistPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/service-details/:id" element={<ServiceDetail />} />
              
              {/* Booking & Checkout Routes */}
              <Route path="/book/:serviceId" element={<BookingForm />} />
              <Route path="/book-service/:serviceId" element={<BookingForm />} />
              <Route path="/checkout" element={<Checkout />} /> 
              <Route path="/booking-details/:id" element={<BookingDetails />} />
              <Route path="/booking-success" element={<BookingSuccess />} />
              <Route path="/my-bookings" element={<MyBookings />} />

              {/* Policy & Contact Routes */}
              <Route path="/privacy-policy" element={<PrivacyPolicy />} />
              <Route path="/terms" element={<TermsAndConditions />} />
              <Route path="/contact" element={<Contact />} />
            </Route>

            {/* Auth Routes */}
            <Route path="/signin" element={<Signin />} />
            <Route path="/signup" element={<Signup />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password/:token" element={<ResetPassword />} />
            
            {/* User Protected Routes */}
            <Route element={<ProtectedRoute />}>
              <Route path="/dashboard" element={<DashboardLayout />}>
                <Route index element={<UserDashboard />} />
                <Route path="profile" element={<Profile />} />
                <Route path="my-bookings" element={<MyBookings />} />
                <Route path="chat" element={<div className="p-10">Booking select karo chat ke liye!</div>} />
                <Route path="chat/:bookingId" element={<ChatPage />} />
              </Route>
            </Route>

            {/* Admin Protected Routes */}
            <Route element={<ProtectedRoute adminOnly={true} />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<Navigate to="dashboard" replace />} />
                <Route path="dashboard" element={<AdminDashboard />} />
                <Route path="category" element={<CategoryPage />} />
                <Route path="services" element={<AllServices />} />
                <Route path="users" element={<UsersList />} />
                <Route path="create-service" element={<CreateService />} />
              </Route>
            </Route>

            {/* Fallback Route */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </ErrorBoundary>
    </ServiceProvider>
  );
}