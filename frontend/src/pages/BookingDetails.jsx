import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { getBookingById } from '../services/api';
import { bookingService } from '../services/bookingService';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';

// Socket connection setup
const socket = io(import.meta.env.VITE_API_URL || "http://localhost:5000");

export default function BookingDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);

  // 1. Data Fetching Function (Handles both api and bookingService safely)
  const fetchDetails = async () => {
    try {
      let res;
      if (typeof bookingService !== 'undefined' && bookingService.getById) {
        res = await bookingService.getById(id);
      } else {
        res = await getBookingById(id);
      }

      const data = res?.data?.data || res?.data;
      setBooking(data || null);
    } catch (err) {
      console.error("Error fetching details:", err);
      toast.error("Details load nahi ho payi!");
    } finally {
      setLoading(false);
    }
  };

  // 2. Real-time Socket Integration & Initial Load
  useEffect(() => {
    fetchDetails();
    
    socket.on('status_updated', (data) => {
      if (data && data.bookingId === id) {
        toast.success("Status Updated!");
        fetchDetails();
      }
    });

    return () => {
      socket.off('status_updated');
    };
  }, [id]);

  // 3. Loading & Fallback States
  if (loading) {
    return <div className="p-10 text-center font-bold text-gray-600">Loading booking details...</div>;
  }
  
  if (!booking) {
    return <div className="p-10 text-center font-bold text-red-500">Booking nahi mili.</div>;
  }

  // Safe status value handler
  const currentStatus = booking.status ? booking.status.toLowerCase() : 'pending';

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white shadow-sm rounded-2xl border border-gray-100">
      <h2 className="text-2xl font-black mb-6 text-purple-700">Booking Status</h2>
      
      {/* Current Status Box */}
      <div className="p-4 bg-gray-50 rounded-xl mb-6 border border-gray-200">
        <p className="text-gray-500 text-sm uppercase font-semibold">Current Status</p>
        <p className="text-xl font-bold capitalize text-gray-800">
          {currentStatus.replace('_', ' ')}
        </p>
      </div>

      {/* Security OTP Section (Only if service in progress or provider dispatched) */}
      {(currentStatus === 'progress' || currentStatus === 'provider_dispatched') && (
        <div className="p-6 border-2 border-dashed border-purple-200 rounded-2xl text-center my-6 bg-purple-50">
          <p className="font-bold text-gray-500">Security OTP</p>
          <h1 className="text-5xl font-black text-purple-600 my-2 tracking-widest">
            {currentStatus === 'progress' ? booking.endOTP : booking.startOTP}
          </h1>
        </div>
      )}

      {/* Booking Financial & Address Details */}
      <div className="space-y-4">
        <div className="flex justify-between border-b pb-3">
          <span className="font-bold text-gray-600">Total Amount</span>
          <span className="text-purple-700 font-black text-lg">₹{booking.totalAmount || 0}</span>
        </div>
        
        <div className="text-gray-600 font-medium pt-1">
          <span className="font-bold text-gray-700 block mb-1">Address:</span>
          <p>
            {typeof booking.address === 'object' && booking.address !== null
              ? `${booking.address.street || ''}, ${booking.address.city || ''}`
              : booking.address || "Address unavailable"}
          </p>
        </div>
      </div>

      {/* Back Button */}
      <button 
        onClick={() => navigate('/my-bookings')} 
        className="w-full mt-8 bg-gray-900 text-white py-3 rounded-xl font-bold hover:bg-gray-800 transition shadow-md"
      >
        Back to List
      </button>
    </div>
  );
}