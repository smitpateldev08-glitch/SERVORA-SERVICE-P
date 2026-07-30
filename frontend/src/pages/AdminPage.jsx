// src/pages/AdminPage.jsx
import React from 'react';
import AdminLayout from '../components/AdminLayout';
import AdminDashboard from '../components/AdminDashboard';
import AdminCategoryForm from '../components/AdminCategoryForm';
import AdminServiceForm from '../components/AdminServiceForm';

const AdminPage = ({ children }) => {
  return (
    <AdminLayout>
      {/* Agar children pass honge to wo render honge, 
          warna default dashboard aur forms show honge */}
      {children ? (
        children
      ) : (
        <>
          {/* 1. Main Dashboard Stats and Overview */}
          <AdminDashboard />

          {/* 2. Admin Controls Section (Forms) */}
          <div className="mt-10 p-6 bg-white rounded-2xl shadow-sm border">
            <h2 className="text-2xl font-bold mb-6 text-gray-800">Admin Management Controls</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Category Management */}
              <div className="p-6 border rounded-xl bg-gray-50">
                <h3 className="text-xl font-semibold mb-4 text-purple-700">Add New Category</h3>
                <AdminCategoryForm />
              </div>

              {/* Services Management */}
              <div className="p-6 border rounded-xl bg-gray-50">
                <h3 className="text-xl font-semibold mb-4 text-emerald-700">Add New Service</h3>
                <AdminServiceForm />
              </div>
            </div>
          </div>

          {/* 3. Additional Tables Section (Future Placeholder) */}
          <div className="mt-8">
            {/* Yaha aap users aur bookings ki tables baad mein add kar sakte hain */}
          </div>
        </>
      )}
    </AdminLayout>
  );
};

export default AdminPage;