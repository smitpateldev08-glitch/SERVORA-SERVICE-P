import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';

export default function BookingSuccess() {
  const navigate = useNavigate();

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center max-w-lg mx-auto bg-white rounded-3xl shadow-sm border border-gray-100 my-10">
      {/* Success Icon */}
      <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mb-6 shadow-sm">
        <CheckCircle2 size={44} />
      </div>

      <h1 className="text-3xl font-black text-green-600 tracking-tight">Booking Confirmed!</h1>
      <p className="mt-2 text-gray-600 font-medium text-base">
        Aapka booking successfully process ho gaya hai. Service provider jald hi aapse contact karega.
      </p>

      {/* Action Button */}
      <div className="flex flex-col sm:flex-row gap-3 w-full mt-8">
        <button 
          onClick={() => navigate('/my-bookings')} 
          className="w-full py-3.5 px-6 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition shadow-md"
        >
          View My Bookings
        </button>
      </div>
    </div>
  );
}