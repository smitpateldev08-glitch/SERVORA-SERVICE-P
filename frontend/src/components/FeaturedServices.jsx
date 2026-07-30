import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import ServiceCard from './ServiceCard';
import axiosInstance from "../services/axiosInstance";
import { toast } from 'react-hot-toast'; // Optional: Agar UI pe error dikhana ho

const FeaturedServices = () => {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      setLoading(true);
      try {
        const res = await axiosInstance.get('/services/featured');
        
        // Backend se data aane ka structure verify karein
        // Agar res.data.data hai toh wo lo, nahi toh res.data
        const data = res.data.success ? res.data.data : (Array.isArray(res.data) ? res.data : []);
        setServices(data);
        
      } catch (err) {
        console.error("Error fetching featured services", err);
        // Toast notification user experience ke liye accha hai
        toast.error("Failed to load featured services.");
        setServices([]);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, []);

  return (
    <section className="py-20 bg-gray-50 dark:bg-gray-900 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-12 text-center">
          <h2 className="text-3xl md:text-4xl font-extrabold text-gray-900 dark:text-white">
            Featured Services
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mt-2">
            Book our top-rated services at the best prices.
          </p>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div key={n} className="h-80 bg-gray-200 dark:bg-gray-800 rounded-2xl animate-pulse" />
            ))}
          </div>
        ) : (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {services.length > 0 ? (
              services.map((service) => (
                <ServiceCard key={service._id} service={service} />
              ))
            ) : (
              <div className="col-span-full text-center text-gray-500 py-10">
                <p>No featured services found.</p>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </section>
  );
};

export default FeaturedServices;