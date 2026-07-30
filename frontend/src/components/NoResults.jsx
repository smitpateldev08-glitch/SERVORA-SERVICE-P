import React from 'react';
import { SearchX } from 'lucide-react';

export default function NoResults({ onClear, title = "No Services Found", message = "We couldn't find any service matching your current search or category. Try adjusting your filters or search term." }) {
  return (
    <div className="flex flex-col items-center justify-center py-20 px-4 text-center">
      {/* Icon Wrapper */}
      <div className="bg-indigo-50 p-6 rounded-full mb-6">
        <SearchX size={56} className="text-indigo-600" />
      </div>

      {/* Text Content */}
      <h3 className="text-2xl font-bold text-gray-800 mb-2">{title}</h3>
      <p className="text-gray-500 max-w-sm mb-8">
        {message}
      </p>

      {/* CTA Button */}
      {onClear && (
        <button 
          onClick={onClear}
          className="px-8 py-3 bg-indigo-600 text-white rounded-full font-semibold shadow-lg hover:bg-indigo-700 hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1"
        >
          Clear All Filters
        </button>
      )}
    </div>
  );
}