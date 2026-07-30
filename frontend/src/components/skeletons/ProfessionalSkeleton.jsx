import React from 'react';

const ProfessionalSkeleton = () => {
  return (
    <div className="animate-pulse bg-white p-6 rounded-xl shadow-sm border border-gray-100">
      <div className="w-24 h-24 bg-gray-200 rounded-full mx-auto mb-4"></div>
      <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-2"></div>
      <div className="h-3 bg-gray-200 rounded w-1/2 mx-auto mb-4"></div>
      <div className="flex justify-center gap-2">
        <div className="h-8 w-20 bg-gray-200 rounded"></div>
      </div>
    </div>
  );
};

export default ProfessionalSkeleton;