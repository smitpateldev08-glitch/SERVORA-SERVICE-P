import React, { useState } from 'react';
import { useForm } from "react-hook-form";
import { createBooking } from '../services/api';
import { bookingService } from '../services/bookingService';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function BookingForm({ serviceId, price }) {
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const payload = {
        ...data,
        serviceId,
        ...(price !== undefined && { totalAmount: price })
      };

      if (typeof bookingService !== 'undefined' && bookingService.create) {
        await bookingService.create(payload);
      } else {
        await createBooking(payload);
      }

      toast.success("Booking Success!");
      navigate('/booking-success');
    } catch (err) {
      console.error("Booking error:", err);
      toast.error("Booking Failed! Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="p-6 bg-white rounded-2xl shadow-md border max-w-lg mx-auto">
      <h3 className="text-xl font-bold mb-4 text-gray-800">Book Service</h3>
      
      <div className="mb-4">
        <input 
          {...register("phone", { required: "Phone number zaroori hai" })} 
          placeholder="Phone Number" 
          className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600" 
        />
        {errors.phone && <span className="text-red-500 text-xs mt-1 block font-medium">{errors.phone.message}</span>}
      </div>

      <div className="mb-4">
        <textarea 
          {...register("address", { required: "Address zaroori hai" })} 
          placeholder="Full Address" 
          rows={3}
          className="w-full p-3 border rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-600 resize-none" 
        />
        {errors.address && <span className="text-red-500 text-xs mt-1 block font-medium">{errors.address.message}</span>}
      </div>

      <button 
        type="submit"
        disabled={loading} 
        className="w-full bg-purple-600 text-white py-3 rounded-xl font-bold hover:bg-purple-700 transition disabled:opacity-50 shadow-md"
      >
        {loading ? "Processing..." : "Book Now"}
      </button>
    </form>
  );
}