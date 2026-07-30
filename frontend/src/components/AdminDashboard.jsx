import React, { useState, useEffect, useRef, useMemo } from "react";
import API, { getDashboardStats, fetchAllBookings, deleteBooking } from "../services/api";
import toast from "react-hot-toast";
import { io } from "socket.io-client";
import { RefreshCw, Search, Users, Briefcase, DollarSign, Calendar, AlertCircle, Eye, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';

export default function AdminDashboard({ user }) {
  // --- Socket Setup ---
  const socketRef = useRef(null);

  // --- Core States ---
  const [stats, setStats] = useState({ totalBookings: 0, totalUsers: 0, totalServices: 0, totalEarnings: 0 });
  const [usersList, setUsersList] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // --- UI States ---
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  // --- Fetch Data Engine ---
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [statsRes, userRes, bookingRes] = await Promise.all([
        API.get("/admin/stats"),
        API.get("/admin/users"),
        fetchAllBookings()
      ]);
      setStats(statsRes.data);
      
      // --- Safe & Robust check for Users ---
      const usersData = userRes.data?.users || userRes.data?.data || userRes.data;
      setUsersList(Array.isArray(usersData) ? usersData : []);
      
      // --- Safe & Robust check for Bookings ---
      const bookingsData = bookingRes.data?.bookings || bookingRes.data?.data || bookingRes.data;
      setBookings(Array.isArray(bookingsData) ? bookingsData : []);

    } catch (err) {
      toast.error("Dashboard data load karne mein error aaya!");
    } finally {
      setLoading(false);
    }
  };

  // --- Lifecycle & Socket ---
  useEffect(() => {
    socketRef.current = io(import.meta.env.VITE_API_URL || "http://localhost:5000", {
      transports: ["websocket"],
    });

    socketRef.current.on("newBooking", () => {
      toast.success("Nayi booking aayi hai! 🎉");
      fetchDashboardData();
    });

    fetchDashboardData();

    return () => socketRef.current.disconnect();
  }, []);

  // --- Handlers ---
  const handleStatusUpdate = async (id, status) => {
    try {
      await API.put(`/admin/bookings/${id}`, { status });
      toast.success(`Status updated to ${status}!`);
      fetchDashboardData();
    } catch (err) { toast.error("Update failed"); }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this booking?")) {
      try {
        await deleteBooking(id);
        toast.success("Booking deleted successfully");
        fetchDashboardData();
      } catch (err) { toast.error("Failed to delete booking"); }
    }
  };

  const deleteUser = async (id) => {
    if (!window.confirm("Kya aap sach mein ye user delete karna chahte hain?")) return;
    try {
      await API.delete(`/admin/user/${id}`);
      toast.success("User deleted successfully.");
      fetchDashboardData();
    } catch (err) { toast.error("Delete failed"); }
  };

  // --- Filtered Data (Performance Optimized) ---
  const filteredBookings = useMemo(() => {
    return bookings.filter((b) => {
      const matchesSearch = b.userId?.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            b.serviceId?.title?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === "all" || b.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [bookings, searchQuery, statusFilter]);

  if (loading) return <div className="p-20 text-center text-xl font-bold animate-pulse text-purple-700">Loading Control Panel...</div>;

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8 bg-gray-50 min-h-screen">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-extrabold text-gray-800">Admin Control Center</h1>
        <button onClick={fetchDashboardData} className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border shadow-sm hover:bg-gray-50">
          <RefreshCw size={18} /> Refresh
        </button>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <StatCard title="Total Bookings" value={stats.totalBookings} icon={<Calendar />} color="bg-purple-600" />
        <StatCard title="System Users" value={stats.totalUsers} icon={<Users />} color="bg-blue-600" />
        <StatCard title="Active Services" value={stats.totalServices} icon={<Briefcase />} color="bg-green-600" />
        <StatCard title="Total Earnings" value={`₹${stats.totalEarnings || 0}`} icon={<DollarSign />} color="bg-orange-600" />
      </div>

      {/* Bookings Table Section */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <div className="flex flex-wrap gap-4 mb-6">
          <div className="flex-1 flex items-center border rounded-lg px-3 min-w-[200px]">
             <Search size={20} className="text-gray-400 mr-2"/>
             <input 
              type="text" placeholder="Search by user or service..." 
              className="w-full p-2 outline-none"
              onChange={(e) => setSearchQuery(e.target.value)}
             />
          </div>
          <select className="border p-2 rounded-lg cursor-pointer" onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b bg-gray-50">
                <th className="p-4">Service</th>
                <th className="p-4">User</th>
                <th className="p-4">Status</th>
                <th className="p-4">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map(b => (
                <tr key={b._id} className="border-b hover:bg-gray-50">
                  <td className="p-4 font-medium">{b.serviceId?.title || "N/A"}</td>
                  <td className="p-4">{b.userId?.name || "N/A"}</td>
                  <td className="p-4 capitalize">
                    <span className={`px-2 py-1 rounded-full text-xs font-semibold ${b.status === 'completed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="p-4 flex gap-3">
                    <button title="View" className="text-blue-500 hover:text-blue-700"><Eye size={18} /></button>
                    <button title="Edit" className="text-yellow-500 hover:text-yellow-700"><Edit size={18} /></button>
                    <button onClick={() => handleStatusUpdate(b._id, 'completed')} className="text-green-600 hover:text-green-800"><CheckCircle size={18}/></button>
                    <button onClick={() => handleDelete(b._id)} title="Delete" className="text-red-500 hover:text-red-700"><Trash2 size={18} /></button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Users Management Section */}
      <div className="bg-white rounded-xl shadow-sm border p-6">
        <h2 className="text-xl font-bold mb-4">User Management</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {usersList.map(u => (
            <div key={u._id} className="p-4 border rounded-lg flex justify-between items-center hover:shadow-md transition">
              <div>
                <p className="font-bold">{u.name}</p>
                <p className="text-sm text-gray-500">{u.email}</p>
              </div>
              <button onClick={() => deleteUser(u._id)} className="text-red-500 hover:text-red-700"><Trash2 size={18}/></button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, color }) {
  return (
    <div className={`${color} text-white p-6 rounded-2xl shadow-lg flex justify-between items-center`}>
      <div>
        <p className="opacity-80 text-sm">{title}</p>
        <h2 className="text-3xl font-bold mt-1">{value}</h2>
      </div>
      <div className="p-3 bg-white/20 rounded-full">{icon}</div>
    </div>
  );
}