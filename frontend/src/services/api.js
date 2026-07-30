import axios from 'axios';
import { toast } from 'react-hot-toast';

// 1. Axios Configuration
const API = axios.create({
  baseURL: (import.meta.env?.VITE_API_BASE_URL || import.meta.env?.REACT_APP_API_URL) || "http://localhost:5000/api",
  withCredentials: true, // Cookies ke liye zaroori hai
  headers: { "Content-Type": "application/json" },
});

// 2. Request Interceptor (Attaching Token)
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => {
  return Promise.reject(error);
});

// 3. Response Interceptor (Session Management with Bypass Logic)
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const currentPath = window.location.pathname;

      // Routes that should NOT trigger a hard redirect to /signin on 401
      const bypassRoutes = [
        "/admin",
        "/admin/dashboard",
        "/admin/categories",
        "/admin/services",
        "/admin/create-service",
        "/dashboard"
      ];

      const shouldBypass = bypassRoutes.some((route) =>
        currentPath.startsWith(route)
      );

      if (!shouldBypass && currentPath !== "/signin") {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        toast.error("Session expired. Please sign in again.");
        window.location.href = "/signin";
      }
    }
    return Promise.reject(error);
  }
);

// ==========================================
// API ENDPOINTS
// ==========================================

// Auth
export const registerUser = (data) => API.post("/auth/register", data);
export const signinUser = (data) => API.post("/auth/signin", data);
export const fetchMe = () => API.get("/auth/me");
export const logoutUser = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  return API.post("/auth/logout");
};
export const forgotPassword = (data) => API.post("/auth/forgot-password", data);
export const resetPassword = (token, data) => API.post(`/auth/reset-password/${token}`, data);
export const verifyEmail = (token) => API.get(`/auth/verify-email/${token}`);

// User Profile, Bookings & Addresses
export const getUserProfile = () => API.get("/user/profile");
export const updateUserProfile = (data) => API.put("/user/profile", data);
export const addAddress = (data) => API.post("/user/address", data);
export const fetchUserAddresses = () => API.get("/user/address");
export const updateAddress = (id, data) => API.put(`/user/address/${id}`, data);
export const deleteAddress = (id) => API.delete(`/user/address/${id}`);
export const getUserBookings = () => API.get("/bookings/my-bookings");
export const getBookingById = (id) => API.get(`/bookings/${id}`);
export const createBooking = (data) => API.post("/bookings/create", data);
export const updateBooking = (id, data) => API.put(`/bookings/${id}`, data);
export const deleteBooking = (id) => API.delete(`/bookings/${id}`);
export const cancelBooking = (id, data) => API.put(`/bookings/status/${id}`, data);
export const verifyBookingOTP = (payload) => API.post("/bookings/verify-otp", payload);

// Services, Categories & Reviews
export const fetchCategories = () => API.get("/categories");
export const fetchAllServices = (params, signal) => API.get("/services", { params, signal });
export const fetchFeaturedServices = (signal) => API.get("/services/featured", { signal });
export const fetchServiceById = (id) => API.get(`/services/${id}`);
export const createService = (data) => API.post("/services", data, { headers: { "Content-Type": "multipart/form-data" } });
export const updateService = (id, data) => API.put(`/services/${id}`, data, { headers: { "Content-Type": "multipart/form-data" } });
export const deleteService = (id) => API.delete(`/services/${id}`);
export const postReview = (data) => API.post("/reviews", data);
export const getServiceReviews = (serviceId) => API.get(`/reviews/${serviceId}`);
export const createCategory = (data) => API.post("/categories", data, { headers: { "Content-Type": "multipart/form-data" } });
export const searchServices = (query) => API.get("/services/search", { params: { query } });

// Providers (Fixed to match backend singular /provider route)
export const fetchTopProfessionals = () => API.get("/provider/top");
export const registerProvider = (data) => API.post("/provider/register", data);
export const fetchProviders = () => API.get("/provider");
export const fetchProviderById = (id) => API.get(`/provider/${id}`);
export const fetchProviderBookings = () => API.get("/provider/bookings");
export const acceptBooking = (id) => API.put(`/provider/bookings/${id}/accept`);
export const fetchProvidersByService = (serviceId) => API.get(`/provider/service/${serviceId}`);
export const completeBooking = (id) => API.put(`/provider/bookings/${id}/complete`);

// Payments, Notifications & Chat
export const createOrder = (data) => API.post("/payment/create-order", data);
export const verifyPayment = (data) => API.post("/payment/verify", data);
export const markNotificationRead = (id) => API.put(`/notifications/${id}/read`);
export const fetchChatMessages = (roomId) => API.get(`/chats/${roomId}`);
export const sendChatMessage = (roomId, data) => API.post(`/chats/${roomId}`, data);

// Admin
export const adminSignin = (data) => API.post("/admin/signin", data);
export const getDashboardStats = () => API.get("/admin/stats");
export const fetchAllUsers = () => API.get("/admin/users");
export const fetchAllProviders = () => API.get("/admin/providers");
export const approveProvider = (id) => API.put(`/admin/providers/${id}/approve`);

// Safe nested data extractor handled cleanly for admin bookings
export const fetchAllBookings = async () => {
  const res = await API.get("/admin/bookings");
  const actualData = res.data?.bookings || res.data?.data || res.data;
  return Array.isArray(actualData) ? actualData : [];
};

export const deleteAdminBooking = (id) => API.delete(`/admin/bookings/${id}`);
export const fetchTestimonials = () => API.get("/testimonials");

export default API;