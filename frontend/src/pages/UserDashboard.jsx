import React, { useState, useEffect, lazy, Suspense } from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { getUserBookings, fetchAllServices, deleteBooking, getDashboardStats } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

// Lazy Import Components for better performance
const DashboardStats = lazy(() => import('../components/DashboardStats'));
const UpcomingBooking = lazy(() => import('../components/UpcomingBooking'));
const RecentActivity = lazy(() => import('../components/RecentActivity'));
const Recommended = lazy(() => import('../components/Recommended'));
const Offers = lazy(() => import('../components/Offers'));

const UserDashboard = () => {
  const { user, loading: authLoading } = useAuth();
  
  // States
  const [stats, setStats] = useState({ total: 0, completed: 0, pending: 0, cancelled: 0 });
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      setLoading(false);
      return;
    }

    const loadDashboard = async () => {
      setLoading(true);
      try {
        const [statsRes, bookingsRes, servicesRes] = await Promise.all([
          getDashboardStats(),
          getUserBookings(),
          fetchAllServices()
        ]);

        if (statsRes.data) setStats(statsRes.data);
        // Assuming bookings are in an array, taking the first one as "Upcoming"
        setBookings(bookingsRes.data?.data || bookingsRes.data || []);
        setServices(servicesRes.data?.data || servicesRes.data || []);
      } catch (err) {
        console.error(err);
        toast.error("Dashboard data load karne mein error aaya!");
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [user]);

  const handleCancel = async (id) => {
    if (window.confirm("Kya aap sach mein booking cancel karna chahte hain?")) {
      try {
        await deleteBooking(id);
        setBookings(bookings.filter(b => b._id !== id));
        toast.success("Booking cancel ho gayi!");
      } catch (err) {
        toast.error("Cancel karne mein error aaya.");
      }
    }
  };

  if (authLoading || loading) return (
    <div className="flex justify-center items-center min-h-screen">
      <Loader2 className="animate-spin text-blue-600" size={40} />
    </div>
  );

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8 bg-gray-50 min-h-screen">
      <Suspense fallback={<div className="p-10 text-center">Loading...</div>}>
        
        {/* Welcome Header */}
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Welcome Back, {user?.name || "User"}! 👋</h1>
        </div>

        {/* Stats Section */}
        <DashboardStats stats={stats} />

        {/* Main Grid Layout */}
        <div className="grid md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            {/* Pass the first booking if array, or entire data to component */}
            <UpcomingBooking bookingData={bookings.length > 0 ? bookings[0] : []} onCancel={handleCancel} />
            <RecentActivity bookings={bookings} />
          </div>
          
          <div className="space-y-6">
            <Recommended />
            <Offers />
          </div>
        </div>

        {/* Available Services Section */}
        <div>
          <h2 className="text-xl font-bold mb-4">Available Services</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {services.map((item) => (
              <div key={item._id} className="p-5 border border-gray-100 rounded-2xl shadow-sm bg-white hover:shadow-md transition">
                <h3 className="font-bold text-lg">{item.name}</h3>
                <p className="text-gray-600 mb-4">Price: ₹{item.price}</p>
                <button 
                  className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg font-bold hover:bg-blue-700 transition"
                  onClick={() => navigate(`/booking/${item._id}`)}
                >
                  Book Now
                </button>
              </div>
            ))}
          </div>
        </div>

      </Suspense>
    </div>
  );
};

export default UserDashboard;