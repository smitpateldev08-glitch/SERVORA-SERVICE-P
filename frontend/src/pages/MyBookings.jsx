import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, Info, Loader2, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

// Dono services ke liye safe imports aur fallback support
import { getUserBookings, cancelBooking } from '../services/api';
import { bookingService } from '../services/bookingService';
import BookingCard from '../components/BookingCard';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  // 1. Data Fetching Function (Handles both api and bookingService safely)
  const fetchBookings = async () => {
    try {
      setLoading(true);
      let res;
      if (typeof bookingService !== 'undefined' && bookingService.getAll) {
        res = await bookingService.getAll();
      } else {
        res = await getUserBookings();
      }

      const data = res?.data?.data || res?.data || [];
      setBookings(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Error fetching bookings:", err);
      toast.error("Bookings load nahi ho payi!");
      setBookings([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  // 2. Cancellation Logic (Supports both api and bookingService functions)
  const handleCancel = async (id) => {
    if (window.confirm("Kya aap sach mein ye booking cancel karna chahte hain?")) {
      try {
        if (typeof cancelBooking === 'function') {
          await cancelBooking(id, { status: "cancelled" });
        } else if (bookingService && bookingService.cancel) {
          await bookingService.cancel(id);
        }
        toast.success("Booking successfully cancel ho gayi!");
        fetchBookings(); 
      } catch (err) {
        console.error("Cancellation error:", err);
        toast.error("Booking cancel karne mein problem aayi. Please try again.");
      }
    }
  };

  // 3. Status Badge Helper Styling
  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "completed": 
        return "bg-green-100 text-green-700 border-green-200";
      case "pending": 
        return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "cancelled": 
        return "bg-rose-100 text-rose-700 border-rose-200";
      default: 
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  // 4. Loading UI
  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <Loader2 className="animate-spin text-purple-600" size={40} />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-3xl font-black mb-6 text-purple-700">My Bookings</h2>
      
      {bookings.length === 0 ? (
        <div className="text-center p-12 border-2 border-dashed border-gray-200 rounded-3xl bg-gray-50">
          <p className="text-gray-500 text-lg font-medium">Abhi koi active bookings nahi hain.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const bookingId = booking._id || booking.id;
            const serviceTitle = booking.serviceId?.title || booking.title || "Service";
            const bookingStatus = booking.status || "pending";

            return (
              <div 
                key={bookingId} 
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 bg-white border border-gray-100 rounded-2xl shadow-sm hover:shadow-md transition-shadow gap-4"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-purple-50 text-purple-600 rounded-xl">
                    <Calendar size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-gray-900">{serviceTitle}</h3>
                    <p className="text-sm text-gray-500">
                      {booking.date ? new Date(booking.date).toLocaleDateString("en-US", {
                        year: 'numeric', month: 'long', day: 'numeric'
                      }) : "Date pending"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-center">
                  <span className={`px-4 py-1.5 rounded-full text-xs font-bold border ${getStatusStyle(bookingStatus)}`}>
                    {bookingStatus.toUpperCase()}
                  </span>
                  
                  {bookingStatus.toLowerCase() === "pending" && (
                    <button 
                      onClick={() => handleCancel(bookingId)}
                      className="text-rose-500 hover:bg-rose-50 p-2.5 rounded-xl transition-all"
                      title="Cancel Booking"
                    >
                      <Trash2 size={20} />
                    </button>
                  )}
                  
                  <button 
                    onClick={() => navigate(`/booking-details/${bookingId}`)}
                    className="text-blue-500 hover:bg-blue-50 p-2.5 rounded-xl transition-all"
                    title="View Details"
                  >
                    <Info size={20} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}