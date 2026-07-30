import React from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import Breadcrumbs from '../components/Breadcrumbs';
import ContactCTA from '../components/ContactCTA';

const MainLayout = () => {
  return (
    <div className="flex flex-col min-h-screen bg-white dark:bg-gray-950 transition-colors duration-300">
      {/* Navbar: Sticky top par rehne ke liye aap Navbar mein fixed/sticky class add kar sakte hain */}
      <Navbar /> 
      
      {/* Main Content Area */}
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* Breadcrumbs: Navigation history ke liye */}
        <div className="mb-4">
          <Breadcrumbs />
        </div>

        {/* Dynamic Content */}
        <Outlet /> 
      </main>

      {/* CTA Section: Footer se just pehle */}
      <ContactCTA />
      
      {/* Footer */}
      <Footer />
    </div>
  );
};

export default MainLayout;