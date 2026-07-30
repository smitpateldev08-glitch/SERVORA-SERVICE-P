import React from 'react';

export default function FeaturedCategories({ setCategory }) {
  const categories = ["Cleaning", "Plumbing", "Electrical", "Painting"];

  return (
    <section className="mb-12">
      <h2 className="text-2xl font-bold mb-6 text-gray-800">Popular Categories</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {categories.map((cat) => (
          <button 
            key={cat}
            onClick={() => setCategory(cat)}
            className="p-6 bg-white rounded-2xl shadow-sm border border-gray-100 hover:border-purple-300 transition text-center font-semibold text-gray-700"
          >
            {cat}
          </button>
        ))}
      </div>
    </section>
  );
}