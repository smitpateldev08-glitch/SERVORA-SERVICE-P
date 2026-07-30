import React from "react";
import { FaCut, FaBroom, FaTools, FaTruck, FaPaintRoller } from 'react-icons/fa';

const categories = [
  { name: 'All', icon: <FaCut size={24} /> }, // Placeholder icon for 'All'
  { name: 'Salon', icon: <FaCut size={24} /> },
  { name: 'Cleaning', icon: <FaBroom size={24} /> },
  { name: 'Repair', icon: <FaTools size={24} /> },
  { name: 'Shifting', icon: <FaTruck size={24} /> },
  { name: 'Painting', icon: <FaPaintRoller size={24} /> },
];

export default function CategorySection({ activeCategory, setCategory }) {
  return (
    <section className="py-16 px-6 bg-gray-50 dark:bg-gray-950 transition-colors">
      <div className="max-w-6xl mx-auto">
        <h2 className="text-3xl font-black text-gray-900 dark:text-white mb-10 text-center tracking-tight">
          Explore Categories
        </h2>
        
        {/* Grid Container */}
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {categories.map((cat) => {
            const isActive = activeCategory === cat.name;
            
            return (
              <button 
                key={cat.name}
                onClick={() => setCategory(cat.name)}
                className={`flex flex-col items-center p-6 border transition-all duration-300 rounded-2xl cursor-pointer
                  ${isActive 
                    ? "bg-purple-700 text-white shadow-lg shadow-purple-200 dark:shadow-none border-purple-700" 
                    : "bg-white dark:bg-gray-900 border-gray-100 dark:border-gray-800 hover:border-purple-300 dark:hover:border-purple-700 text-gray-700 dark:text-gray-300"
                  }`}
              >
                <div className={`mb-3 ${isActive ? "text-white" : "text-purple-600 dark:text-purple-400"}`}>
                  {cat.icon}
                </div>
                <span className="font-bold text-sm">{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}