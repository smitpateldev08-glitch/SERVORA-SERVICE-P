import React from 'react';

/**
 * Categories Component
 * @param {Array} categories - List of category objects (e.g., [{_id, name}])
 * @param {string} activeCategory - Currently selected category
 * @param {Function} setCategory - Function to update category
 */
const Categories = ({ categories = [], activeCategory, setCategory }) => {
  return (
    <nav className="max-w-7xl mx-auto px-4 py-8 flex flex-wrap gap-3 justify-center">
      {/* 'All' button manually add kiya hai, agar API mein nahi hai toh */}
      <button 
        onClick={() => setCategory("All")}
        className={`px-6 py-2.5 rounded-full shadow-sm border transition-all font-medium capitalize ${
          activeCategory === "All" 
            ? "bg-purple-600 text-white border-purple-600" 
            : "bg-white text-gray-700 border-gray-200 hover:border-purple-500"
        }`}
      >
        All
      </button>

      {categories.map((item) => (
        <button 
          key={item._id} 
          onClick={() => setCategory(item.name)}
          className={`px-6 py-2.5 rounded-full shadow-sm border transition-all font-medium capitalize ${
            activeCategory === item.name 
              ? "bg-purple-600 text-white border-purple-600" 
              : "bg-white text-gray-700 border-gray-200 hover:border-purple-500"
          }`}
        >
          {/* Service name ko clean dikhane ke liye hyphen replace kiya */}
          {item.name.replace('-', ' ')}
        </button>
      ))}
    </nav>
  );
};

export default Categories;