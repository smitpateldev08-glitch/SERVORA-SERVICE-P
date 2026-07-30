  import React, { memo } from 'react';

  const TestimonialSkeleton = memo(() => (
    <div className="animate-pulse bg-white p-8 rounded-2xl border border-gray-100 shadow-sm">
      <div className="h-4 bg-gray-200 rounded w-full mb-4"></div>
      <div className="h-4 bg-gray-200 rounded w-5/6 mb-6"></div>
      <div className="flex items-center gap-4">
        <div className="w-12 h-12 bg-gray-200 rounded-full flex-shrink-0"></div>
        <div className="space-y-2">
          <div className="h-3 bg-gray-200 rounded w-24"></div>
          <div className="h-2 bg-gray-200 rounded w-16"></div>
        </div>
      </div>
    </div>
  ));

  TestimonialSkeleton.displayName = 'TestimonialSkeleton';
  export default TestimonialSkeleton;