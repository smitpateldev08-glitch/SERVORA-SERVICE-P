import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, ArrowRight } from 'lucide-react';

export default function BookingCard({ booking }) {
  const navigate = useNavigate();

  // Safe identifiers and property fallbacks
  const bookingId = booking?._id || booking?.id;
  const serviceName = booking?.service?.name || booking?.serviceId?.title || booking?.title || "Service Booking";
  const rawStatus = booking?.status || 'pending';
  const formattedStatus = rawStatus.replace('_', ' ');

  // Status badge styling helper
  const getBadgeStyle = (status) => {
    switch (status?.toLowerCase()) {
      case "completed":
        return "bg-green-50 text-green-700 border border-green-200";
      case "pending":
        return "bg-yellow-50 text-yellow-700 border border-yellow-200";
      case "cancelled":
        return "bg-rose-50 text-rose-700 border border-rose-200";
      default:
        return "bg-purple-50 text-purple-600 border border-purple-100";
    }
  };

  return (
    <div className="p-5 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
      <div className="space-y-2">
        {/* Status Badge */}
        <span className={`inline-block text-xs font-bold uppercase px-3 py-1 rounded-full ${getBadgeStyle(rawStatus)}`}>
          {formattedStatus}
        </span>

        {/* Service Title */}
        <h3 className="text-lg font-bold text-gray-900">
          {serviceName}
        </h3>

        {/* Date and Amount info */}
        <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500 font-medium">
          {booking?.date && (
            <span className="flex items-center gap-1">
              <Calendar size={14} />
              {new Date(booking.date).toLocaleDateString("en-US", { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          )}
          <p>
            Amount: <span className="font-black text-purple-700">₹{booking?.totalAmount || 0}</span>
          </p>
        </div>
      </div>

      {/* View Details Button */}
      <button
        onClick={() => bookingId && navigate(`/booking-details/${bookingId}`)}
        className="px-5 py-2.5 bg-purple-600 text-white rounded-xl font-bold text-sm hover:bg-purple-700 transition shadow-sm w-full md:w-auto text-center flex items-center justify-center gap-2 group"
      >
        <span>View Details</span>
        <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
      </button>
    </div>
  );
}