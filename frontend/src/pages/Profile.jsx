import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Loader2, Calendar, Package, Trash2, ExternalLink } from 'lucide-react';
import { getUserProfile, updateUserProfile, getUserBookings, cancelBooking } from '../services/api';

export default function Profile() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('profile');
  const [user, setUser] = useState({ name: '', email: '', phone: '' });
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [profileRes, bookingRes] = await Promise.all([
        getUserProfile(),
        getUserBookings()
      ]);
      setUser(profileRes.data?.data || profileRes.data);
      setBookings(bookingRes.data?.data || []);
    } catch (err) {
      toast.error("Data load karne mein error aaya!");
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async (id) => {
    if (!window.confirm("Kya aap sach mein booking cancel karna chahte hain?")) return;
    try {
      await cancelBooking(id, { status: 'cancelled' });
      toast.success("Booking cancel ho gayi.");
      fetchData(); // Refresh list
    } catch (err) {
      toast.error("Cancellation fail rahi.");
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      await updateUserProfile(user);
      toast.success("Profile updated! ✨");
    } catch (err) {
      toast.error("Update fail ho gaya.");
    } finally {
      setUpdating(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'completed': return 'bg-green-100 text-green-700';
      case 'cancelled': return 'bg-red-100 text-red-700';
      case 'pending': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  if (loading) return <div className="flex justify-center p-20"><Loader2 className="animate-spin text-purple-700" size={40} /></div>;

  return (
    <div className="max-w-3xl mx-auto p-6 mt-10">
      <div className="flex gap-4 mb-8 border-b border-gray-200">
        <button onClick={() => setActiveTab('profile')} className={`pb-3 font-bold ${activeTab === 'profile' ? 'text-purple-700 border-b-2 border-purple-700' : 'text-gray-500'}`}>My Profile</button>
        <button onClick={() => setActiveTab('bookings')} className={`pb-3 font-bold ${activeTab === 'bookings' ? 'text-purple-700 border-b-2 border-purple-700' : 'text-gray-500'}`}>My Bookings</button>
      </div>

      {activeTab === 'profile' ? (
        <form onSubmit={handleUpdate} className="bg-white p-8 rounded-3xl shadow-sm border space-y-6">
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Full Name</label>
            <div className="relative"><User className="absolute left-3 top-3.5 text-gray-400" size={18} /><input type="text" value={user.name || ''} onChange={e => setUser({...user, name: e.target.value})} className="w-full pl-10 p-3 border-2 rounded-2xl" /></div>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Email</label>
            <div className="relative"><Mail className="absolute left-3 top-3.5 text-gray-400" size={18} /><input type="email" value={user.email || ''} disabled className="w-full pl-10 p-3 border-2 rounded-2xl bg-gray-50" /></div>
          </div>
          <button type="submit" disabled={updating} className="w-full bg-purple-700 text-white py-4 rounded-2xl font-black">{updating ? "Saving..." : "Save Changes"}</button>
        </form>
      ) : (
        <div className="space-y-4">
          {bookings.length > 0 ? bookings.map((b) => (
            <div key={b._id} className="bg-white p-6 rounded-2xl shadow-sm border flex justify-between items-center">
              <div>
                <h3 className="font-bold text-lg">{b.service?.name || "Service"}</h3>
                <p className="text-sm text-gray-500 flex items-center gap-2"><Package size={14}/> ₹{b.totalAmount} • <Calendar size={14}/> {new Date(b.createdAt).toLocaleDateString()}</p>
                <span className={`mt-2 inline-block px-3 py-1 rounded-full text-xs font-bold uppercase ${getStatusColor(b.status)}`}>{b.status}</span>
              </div>
              <div className="flex gap-3">
                <button 
                  onClick={() => navigate(`/service-details/${b.serviceId?._id || b.serviceId}`)} 
                  className="p-2 text-purple-700 hover:bg-purple-50 rounded-lg"
                >
                  <ExternalLink size={20} />
                </button>
                {b.status !== 'cancelled' && <button onClick={() => handleCancel(b._id)} className="p-2 text-red-600 hover:bg-red-50 rounded-lg"><Trash2 size={20} /></button>}
              </div>
            </div>
          )) : <p className="text-center text-gray-500 py-10">Koi bookings nahi mili!</p>}
        </div>
      )}
    </div>
  );
}