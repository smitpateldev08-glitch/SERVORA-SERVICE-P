// src/pages/PaymentFailed.jsx
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { XCircle, RefreshCw } from 'lucide-react';

export default function PaymentFailed() {
  const navigate = useNavigate();

  return (
    <div className="max-w-md mx-auto mt-20 p-8 bg-white rounded-3xl shadow-xl text-center border">
      <XCircle className="w-20 h-20 text-red-500 mx-auto mb-4" />
      <h1 className="text-3xl font-bold text-gray-800">Payment Failed!</h1>
      <p className="text-gray-500 mt-2">Kuch technical dikkat aayi hai. Kripya dobara koshish karein.</p>
      
      <button onClick={() => navigate('/checkout')} className="mt-8 w-full py-3 bg-red-600 text-white rounded-xl font-bold flex items-center justify-center">
        <RefreshCw className="mr-2" /> Retry Payment
      </button>
    </div>
  );
}