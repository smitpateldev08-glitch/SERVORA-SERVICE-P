import React from 'react';
import { useNavigate } from 'react-router-dom';

const ContactCTA = () => {
  const navigate = useNavigate();

  return (
    <section className="py-20 px-6 text-center bg-white dark:bg-[#0a0a0b] transition-colors duration-300">
      <div className="max-w-3xl mx-auto">
        <h2 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-6">
          Need Help? Book a Professional Today!
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-10 max-w-lg mx-auto">
          Expert services, verified professionals, and peace of mind at your doorstep.
        </p>
        
        <div className="flex flex-col sm:flex-row justify-center gap-4">
          {/* Book Now button */}
          <button 
            onClick={() => navigate('/book')}
            className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3.5 rounded-xl font-bold transition-all shadow-lg shadow-purple-500/20"
          >
            Book Now
          </button>
          
          {/* Contact Us button */}
          <button 
            onClick={() => navigate('/contact')}
            className="bg-transparent text-purple-600 dark:text-purple-400 border-2 border-purple-600 hover:bg-purple-50 dark:hover:bg-purple-900/20 px-8 py-3.5 rounded-xl font-bold transition-all"
          >
            Contact Us
          </button>
        </div>
      </div>
    </section>
  );
};

export default ContactCTA;