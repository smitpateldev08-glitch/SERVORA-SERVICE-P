import React, { useState, useEffect } from 'react';
import { fetchAllServices } from '../services/api';
import ServiceCard from './ServiceCard';

const ServiceList = ({ searchParams, onPageChange, currentPage }) => {
  const [services, setServices] = useState([]);
  const [totalServices, setTotalServices] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const limit = 10;

  useEffect(() => {
    const handler = setTimeout(() => {
      const loadServices = async () => {
        setLoading(true);
        setError(null);
        
        try {
          // FIX: searchParams ke undefined hone par fallback diya hai
          const params = Object.fromEntries(searchParams?.entries() || []);
          
          const { data } = await fetchAllServices(params);
          
          // API response handle karna
          setServices(data?.data || []);
          setTotalServices(data?.total || 0);
        } catch (err) {
          console.error("Fetch Error:", err);
          setError("Services load karne mein samasya aayi.");
        } finally {
          setLoading(false);
        }
      };

      loadServices();
    }, 500);

    return () => clearTimeout(handler);
  }, [searchParams]);

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="h-80 bg-gray-200 animate-pulse rounded-2xl"></div>
        ))}
      </div>
    );
  }

  if (error) {
    return <div className="text-red-500 p-6 border border-red-100 bg-red-50 rounded-2xl text-center">{error}</div>;
  }

  if (services.length === 0) {
    return (
      <div className="text-center py-20 text-gray-500 bg-gray-50 rounded-2xl border border-gray-100">
        <p className="text-lg">Koi services nahi mili.</p>
      </div>
    );
  }

  const totalPages = Math.ceil(totalServices / limit);

  return (
    <>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <ServiceCard key={service._id} service={service} />
        ))}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-4 mt-10">
          <button 
            disabled={currentPage === 1}
            onClick={() => onPageChange(currentPage - 1)}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 hover:border-purple-600 transition"
          >
            Previous
          </button>
          
          <span className="font-bold text-gray-700">
            Page {currentPage} of {totalPages}
          </span>
          
          <button 
            disabled={currentPage === totalPages}
            onClick={() => onPageChange(currentPage + 1)}
            className="px-4 py-2 bg-white border border-gray-300 rounded-lg disabled:opacity-50 hover:border-purple-600 transition"
          >
            Next
          </button>
        </div>
      )}
    </>
  );
};

export default ServiceList;