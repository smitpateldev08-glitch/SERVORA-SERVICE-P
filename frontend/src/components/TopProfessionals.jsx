import React from 'react';
import { FaStar, FaCheckCircle } from 'react-icons/fa';
import ProfessionalSkeleton from './skeletons/ProfessionalSkeleton';

const TopProfessionals = ({ loading, professionals = [] }) => {
  // Loading state handle karna
  if (loading) {
    return (
      <section className="py-20 bg-white dark:bg-[#0a0a0b] transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center text-gray-900 dark:text-white">
            Top Professionals
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[1, 2, 3].map((n) => <ProfessionalSkeleton key={n} />)}
          </div>
        </div>
      </section>
    );
  }

  // Agar koi professional nahi hai to empty show karne ki jagah null return karna
  if (!professionals || professionals.length === 0) {
    return null;
  }

  return (
    <section className="py-20 bg-white dark:bg-[#0a0a0b] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-3xl md:text-4xl font-bold mb-12 text-center text-gray-900 dark:text-white">
          Top Professionals
        </h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {professionals.map((pro) => (
            <div 
              key={pro._id || pro.id} 
              className="bg-gray-50 dark:bg-[#111113] p-6 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-purple-500/50 shadow-sm hover:shadow-2xl hover:shadow-purple-500/10 transition-all duration-300"
            >
              {/* Header: Avatar + Name */}
              <div className="flex items-center gap-4 mb-6">
                <img 
                  src={pro.image || pro.photo || '/default-avatar.png'} 
                  alt={pro.name || 'Professional'} 
                  className="w-16 h-16 rounded-full object-cover border-2 border-purple-500/20 bg-gray-200 dark:bg-gray-700" 
                  loading="lazy" 
                />
                <div>
                  <h3 className="font-bold text-lg text-gray-900 dark:text-white flex items-center gap-1.5">
                    {pro.name || 'Anonymous'} 
                    <FaCheckCircle className="text-purple-500 text-xs" />
                  </h3>
                  <p className="text-purple-600 dark:text-purple-400 text-sm font-medium">
                    {pro.specialization || `${pro.experience || 0} years exp.`}
                  </p>
                </div>
              </div>
              
              {/* Footer: Rating & Jobs */}
              <div className="flex justify-between items-center text-sm pt-4 border-t border-gray-200 dark:border-gray-800">
                <span className="flex items-center gap-1.5 text-yellow-500 font-bold">
                  <FaStar /> {pro.rating ? Number(pro.rating).toFixed(1) : 'New'}
                </span>
                <span className="text-gray-600 dark:text-gray-300 bg-gray-200/50 dark:bg-gray-800 px-4 py-1.5 rounded-full font-medium">
                  {pro.completedJobs || 0} Jobs
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TopProfessionals;