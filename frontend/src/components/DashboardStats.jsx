import React from 'react';
import { LayoutGrid, CheckCircle, Clock, AlertCircle, IndianRupee, Star } from 'lucide-react';

const DashboardStats = ({ stats }) => {
  // Stats items array jisme dono designs ka data merge kiya gaya hai
  const statsCards = [
    { title: "Total Bookings", value: stats?.total || 0, icon: <LayoutGrid />, color: "text-blue-500" },
    { title: "Completed", value: stats?.completed || 0, icon: <CheckCircle />, color: "text-green-500" },
    { title: "Pending", value: stats?.pending || 0, icon: <Clock />, color: "text-yellow-500" },
    { title: "Cancelled", value: stats?.cancelled || 0, icon: <AlertCircle />, color: "text-red-500" },
    { title: "Spent", value: `₹${stats?.spent || 0}`, icon: <IndianRupee />, color: "text-purple-500" },
    { title: "Loyalty Points", value: stats?.points || 0, icon: <Star />, color: "text-orange-500" },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {statsCards.map((stat, idx) => (
        <div key={idx} className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex items-center gap-3">
          <div className={`p-2 rounded-xl bg-gray-50 ${stat.color}`}>
            {React.cloneElement(stat.icon, { size: 20 })}
          </div>
          <div>
            <p className="text-xs text-gray-500 font-medium truncate">{stat.title}</p>
            <h3 className="text-lg font-bold text-gray-900">{stat.value}</h3>
          </div>
        </div>
      ))}
    </div>
  );
};

export default DashboardStats;