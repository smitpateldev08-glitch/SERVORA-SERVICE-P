import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createBooking } from '../services/api';
import { bookingService } from '../services/bookingService';
import toast from 'react-hot-toast';
import { Loader2, ShieldCheck } from 'lucide-react';

export default function BookingCheckout({ serviceId, price }) {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleCheckout = async () => {
    if (!serviceId) {
      toast.error("Service ID missing hai!");
      return;
    }

    setLoading(true);
    try {
      const payload = { 
        serviceId, 
        totalAmount: price || 0 
      };

      if (typeof bookingService !== 'undefined' && bookingService.create) {
        await bookingService.create(payload);
      } else {
        await createBooking(payload);
      }
      
      toast.success("Booking & Payment Successful!");
      navigate('/booking-success');
    } catch (err) {
      console.error("Checkout error:", err);
      toast.error("Checkout fail ho gaya! Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-3xl border border-gray-100 shadow-sm max-w-md mx-auto my-6">
      <div className="flex items-center gap-2 mb-4">
        <ShieldCheck className="text-purple-600" size={24} />
        <h3 className="text-xl font-bold text-gray-900">Payment & Checkout</h3>
      </div>
      
      {/* Price Summary Breakdown */}
      <div className="bg-gray-50 p-4 rounded-2xl mb-6 space-y-2 border border-gray-100">
        <div className="flex justify-between text-sm text-gray-600 font-medium">
          <span>Service Charges</span>
          <span>₹{price || 0}</span>
        </div>
        <div className="flex justify-between py-2 border-t border-gray-200 font-bold text-base">
          <span className="text-gray-800">Total Payable</span>
          <span className="text-xl font-black text-purple-700">₹{price || 0}</span>
        </div>
      </div>

      {/* Checkout Action Button */}
      <button
        disabled={loading}
        onClick={handleCheckout}
        className="w-full bg-purple-600 text-white py-3.5 rounded-xl font-bold hover:bg-purple-700 transition disabled:opacity-50 shadow-md flex items-center justify-center gap-2"
      >
        {loading && <Loader2 className="animate-spin" size={20} />}
        <span>{loading ? "Processing Payment..." : "Pay & Confirm Booking"}</span>
      </button>

      <p className="text-center text-xs text-gray-400 mt-4">
        🔒 Secure checkout powered by your trusted booking system.
      </p>
    </div>
  );
}