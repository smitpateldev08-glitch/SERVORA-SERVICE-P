import React from "react";
import { Users, Briefcase, DollarSign, Clock } from "lucide-react";

const stats = [
  { name: "Total Users", value: "1,234", icon: Users, color: "text-blue-600", bg: "bg-blue-50" },
  { name: "Active Services", value: "85", icon: Briefcase, color: "text-purple-600", bg: "bg-purple-50" },
  { name: "Revenue", value: "$45,200", icon: DollarSign, color: "text-green-600", bg: "bg-green-50" },
  { name: "Pending Tasks", value: "12", icon: Clock, color: "text-orange-600", bg: "bg-orange-50" },
];

export default function DashboardOverview() {
  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div>
        <h2 className="text-2xl font-black text-gray-900">Overview</h2>
        <p className="text-gray-500">Welcome back, check your platform stats here.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => (
          <div key={index} className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm flex items-center gap-4">
            <div className={`p-4 rounded-2xl ${stat.bg} ${stat.color}`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-sm font-bold text-gray-400">{stat.name}</p>
              <p className="text-2xl font-black text-gray-950">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Placeholder for Charts/Recent Activity */}
      <div className="bg-white p-8 rounded-3xl border border-gray-100 shadow-sm">
        <h3 className="font-black text-gray-900 mb-4">Recent Activity</h3>
        <div className="h-64 flex items-center justify-center border-2 border-dashed border-gray-200 rounded-2xl text-gray-400">
          Chart/Table Component placeholder
        </div>
      </div>
    </div>
  );
}