import React, { useRef } from 'react';
import { useReactToPrint } from 'react-to-print';
import { Printer } from 'lucide-react';

export default function Invoice({ booking }) {
  const componentRef = useRef();

  // Print handle karne ka modern function
  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Invoice_${booking?._id || 'booking'}`,
  });

  if (!booking) return null;

  return (
    <div className="flex flex-col items-center">
      {/* Invoice Layout */}
      <div 
        ref={componentRef} 
        className="p-10 border border-gray-200 bg-white max-w-lg w-full shadow-sm"
      >
        <h2 className="text-3xl font-black text-gray-800 mb-2">Invoice</h2>
        <p className="text-gray-500 text-sm">Ghar Seva Services</p>
        
        <div className="my-6 border-y border-gray-100 py-4">
          <p className="text-gray-600"><strong>Invoice #:</strong> {booking._id?.slice(-6).toUpperCase()}</p>
          <p className="text-gray-600"><strong>Date:</strong> {new Date().toLocaleDateString()}</p>
        </div>

        <div className="space-y-3">
          <p className="text-gray-700"><strong>Service:</strong> {booking.serviceName || "Premium Service"}</p>
          <div className="flex justify-between items-center bg-gray-50 p-4 rounded-lg">
            <span className="font-bold text-gray-800">Total Paid</span>
            <span className="text-xl font-black text-indigo-600">₹{booking.totalAmount}</span>
          </div>
        </div>

        <div className="mt-10 text-center text-xs text-gray-400">
          <p>Thank you for choosing Ghar Seva!</p>
        </div>
      </div>

      {/* Action Button */}
      <button 
        onClick={() => handlePrint()} 
        className="mt-6 flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-3 rounded-xl font-bold transition-all shadow-lg"
      >
        <Printer size={20} />
        Download / Print Invoice
      </button>
    </div>
  );
}