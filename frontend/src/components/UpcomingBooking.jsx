import React from 'react';

const UpcomingBooking = ({ bookingData }) => {
  // 1. Loading State
  if (!bookingData) {
    return (
      <div className="p-4 bg-gray-50 rounded-lg text-center animate-pulse">
        <p className="text-gray-400">Loading booking details...</p>
      </div>
    );
  }

  // 2. Empty State
  if (Array.isArray(bookingData) && bookingData.length === 0) {
    return (
      <div className="p-6 border-2 border-dashed border-gray-300 rounded-lg text-center bg-white">
        <p className="text-gray-500 mb-2">Koi upcoming booking nahi hai!</p>
        <button 
          onClick={() => window.location.href = '/services'} 
          className="text-blue-600 font-semibold hover:underline"
        >
          Explore Services
        </button>
      </div>
    );
  }

  // Status ke hisaab se colors define karna
  const getStatusStyles = (status) => {
    switch (status?.toLowerCase()) {
      case 'confirmed':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      case 'cancelled':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  // 3. Render State
  return (
    <div className="p-4 bg-white shadow-sm border border-gray-200 rounded-xl">
      <h2 className="text-lg font-bold text-gray-800 mb-2">Upcoming Booking</h2>
      
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-purple-700">{bookingData.serviceName || "Service Name"}</h3>
          <p className="text-sm text-gray-500">{bookingData.date || "Date not set"}</p>
        </div>
        
        {/* Dynamic Status Badge */}
        <span className={`px-3 py-1 text-xs font-bold rounded-full ${getStatusStyles(bookingData.status)}`}>
          {bookingData.status || "Status N/A"}
        </span>
      </div>
    </div>
  );
};

export default UpcomingBooking;