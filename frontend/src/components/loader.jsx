import React from 'react';

export default function Loader() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] w-full gap-4">
      {/* Dynamic Animated Spinner Ring */}
      <div className="w-14 h-14 border-4 border-indigo-200 border-t-purple-600 rounded-full animate-spin"></div>
      
      {/* Loading Communication Context */}
      <p className="text-gray-500 font-medium text-sm animate-pulse tracking-wide">
        Fetching premium services... Please wait ✨
      </p>
    </div>
  );
}