import React, { useEffect, useState } from 'react';
import API from '../services/api';
import toast from 'react-hot-toast';

export default function ProviderDashboard() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProviderBookings();
  }, []);

  const fetchProviderBookings = async () => {
    try {
      setLoading(true);
      const res = await API.get('/provider/bookings');
      setBookings(res.data.data || []);
    } catch (err) {
      toast.error("Bookings load karne mein error aaya.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (bookingId, newStatus) => {
    try {
      await API.patch(`/provider/bookings/${bookingId}/status`, { status: newStatus });
      toast.success("Status successfully updated!");
      // Local state update karein taki bina page refresh ke UI update ho
      setBookings(prev => 
        prev.map(b => b._id === bookingId ? { ...b, status: newStatus } : b)
      );
    } catch (err) {
      toast.error("Status update fail ho gaya.");
    }
  };

  if (loading) return <div className="p-6 text-center">Loading bookings...</div>;

  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Provider Dashboard</h1>
      
      {bookings.length === 0 ? (
        <p className="text-gray-500">Koi active bookings nahi mili.</p>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div key={b._id} className="bg-white p-4 border rounded-xl flex justify-between items-center shadow-sm">
              <div>
                <p className="font-bold">{b.serviceId?.name || "Unknown Service"}</p>
                <p className="text-sm text-gray-500 capitalize">Status: {b.status.replace('_', ' ')}</p>
              </div>
              
              <div className="space-x-2">
                {b.status === 'pending' && (
                  <button 
                    onClick={() => handleStatusUpdate(b._id, 'provider_dispatched')} 
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Accept
                  </button>
                )}
                {b.status === 'provider_dispatched' && (
                  <button 
                    onClick={() => handleStatusUpdate(b._id, 'progress')} 
                    className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition"
                  >
                    Start Service
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}