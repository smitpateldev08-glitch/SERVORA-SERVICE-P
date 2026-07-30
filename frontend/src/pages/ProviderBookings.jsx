import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import API from '../services/api';

export default function ProviderBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadJobs = async () => {
    try {
      let res;
      if (typeof fetchProviderBookings === 'function') {
        res = await fetchProviderBookings();
      } else {
        res = await API.get("/bookings/provider");
      }
      setBookings(res.data?.data || res.data || []);
    } catch (err) {
      console.error("Fetch bookings error:", err);
      toast.error("Jobs fetch karne me dikkat aayi. 🛠️");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    loadJobs(); 
  }, []);

  const handleStatusChange = async (id, newStatus) => {
    try {
      if (typeof updateBookingStatus === 'function') {
        await updateBookingStatus(id, newStatus);
      } else {
        await API.put(`/bookings/status/${id}`, { status: newStatus });
      }

      toast.success(`Status updated to ${newStatus} 🎉`);
      loadJobs(); // OTP code change ke response trigger ke liye pure list reload optimize kiya
    } catch (err) {
      console.error("Status update error:", err);
      toast.error("Status update nahi ho paya. ❌");
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="text-center font-bold text-purple-700 animate-pulse text-lg">
          Loading Assigned Jobs...⏳
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Assigned Service Requests</h2>
      
      {bookings.length === 0 ? (
        <div className="text-center py-12 border-2 border-dashed rounded-2xl bg-white">
          <p className="text-gray-500 font-medium">Aapko abhi tak koi request nahi mili hai. 👀</p>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <ProviderJobCard 
              key={b._id} 
              booking={b} 
              handleStatusChange={handleStatusChange} 
              refreshData={loadJobs} 
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ================= SUB-COMPONENT: PROVIDER JOB CARD WITH SECURE INPUTS =================
function ProviderJobCard({ booking, handleStatusChange, refreshData }) {
  const [otpInput, setOtpInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleOTPVerify = async (type) => {
    if (!otpInput) {
      toast.error("Kripya OTP enter karein");
      return;
    }
    try {
      setSubmitting(true);
      const res = await verifyBookingOTP({
        bookingId: booking._id,
        otp: otpInput,
        type: type 
      });

      if (res.data.success) {
        toast.success(res.data.message);
        setOtpInput('');
        refreshData(); 
      }
    } catch (err) {
      toast.error(err.response?.data?.message || "Verification failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="border border-gray-100 p-5 rounded-2xl bg-white shadow-sm flex flex-col justify-between gap-4 transition-all hover:shadow-md">
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        
        {/* Left Elements details */}
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center gap-2 flex-wrap">
            <h4 className="text-lg font-bold text-gray-900">{booking.serviceId?.name || "Service Request"}</h4>
            <span className={`text-[11px] font-bold uppercase px-2 py-0.5 rounded-full ${
              booking.status === 'pending' ? 'bg-yellow-100 text-yellow-700' :
              booking.status === 'confirmed' ? 'bg-blue-100 text-blue-700' :
              booking.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
            }`}>
              {booking.status}
            </span>
          </div>
          
          <p className="text-sm text-gray-600 font-medium">👤 Customer: {booking.userId?.name || "N/A"}</p>
          
          {(booking.bookingDate || booking.bookingTimeSlot) && (
            <p className="text-xs text-gray-500 font-medium">
              📅 Schedule: <span className="text-purple-600">{booking.bookingDate ? new Date(booking.bookingDate).toLocaleDateString() : ""}</span> | Slot: <span className="text-purple-600">{booking.bookingTimeSlot || "Anytime"}</span>
            </p>
          )}

          {booking.address && (
            <p className="text-xs text-gray-500">
              📍 Address: {booking.address.houseNo ? `${booking.address.houseNo}, ` : ''}{booking.address.street || ''} {booking.address.pincode ? `(${booking.address.pincode})` : ''}
            </p>
          )}
        </div>
        
        {/* Right Side Buttons Layout */}
        <div className="flex flex-row md:flex-col gap-2 justify-end min-w-[150px]">
          {booking.status === "confirmed" && (
            <button 
              onClick={() => handleStatusChange(booking._id, 'provider_dispatched')} 
              className="w-full bg-indigo-600 text-white font-semibold text-xs px-4 py-2.5 rounded-xl hover:bg-indigo-700 shadow-sm transition-colors"
            >
              Start Journey 🚚
            </button>
          )}

          {(booking.status === "completed" || booking.status === "cancelled") && (
            <div className="w-full text-center text-xs text-gray-400 font-medium py-1 px-3 bg-gray-50 rounded-lg border border-gray-100">
              No Actions Left
            </div>
          )}
        </div>
      </div>

      {/* Conditional verification sub-bars inputs rendering inside component */}
      {booking.status === 'provider_dispatched' && (
        <div className="mt-2 p-3 bg-amber-50/50 rounded-xl border border-amber-200/60 max-w-md">
          <p className="text-xs text-amber-800 mb-2 font-semibold">Enter Start OTP from Customer:</p>
          <div className="flex gap-2">
            <input 
              type="text" 
              maxLength="4"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              className="border border-amber-300 rounded-lg px-3 py-1.5 text-center font-bold tracking-widest text-sm w-28 focus:outline-none bg-white"
              placeholder="0000"
            />
            <button 
              onClick={() => handleOTPVerify('start')}
              disabled={submitting}
              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-1.5 text-xs font-bold rounded-lg transition-colors shadow-sm"
            >
              {submitting ? "Verifying..." : "Verify & Start Work 🚀"}
            </button>
          </div>
        </div>
      )}

      {booking.status === 'progress' && (
        <div className="mt-2 p-3 bg-green-50/50 rounded-xl border border-green-200/60 max-w-md">
          <p className="text-xs text-green-800 mb-2 font-semibold">Enter Completion OTP from Customer:</p>
          <div className="flex gap-2">
            <input 
              type="text" 
              maxLength="4"
              value={otpInput}
              onChange={(e) => setOtpInput(e.target.value)}
              className="border border-green-300 rounded-lg px-3 py-1.5 text-center font-bold tracking-widest text-sm w-28 focus:outline-none bg-white"
              placeholder="0000"
            />
            <button 
              onClick={() => handleOTPVerify('end')}
              disabled={submitting}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-1.5 text-xs font-bold rounded-lg transition-colors shadow-sm"
            >
              {submitting ? "Verifying..." : "Verify & Complete Work ✅"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}