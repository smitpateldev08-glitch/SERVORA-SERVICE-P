import React, { useState, useMemo } from "react";
import ServiceCard from "../components/ServiceCard";

export default function HomeView({ services, loading, error, category, setCategory, page, setPage, totalPages }) {
  const [searchTerm, setSearchTerm] = useState("");
  const categories = ["All", "Cleaning", "Plumbing", "Electrical", "Painting"];

  // Search Logic (Memoized for performance)
  const filteredServices = useMemo(() => {
    if (!services?.length) return [];
    return services.filter((s) =>
      s?.name?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  }, [services, searchTerm]);

  // Loading & Error States
  if (loading) return <div className="text-center py-20 animate-pulse text-indigo-600 font-bold">Loading Services...</div>;
  if (error) return <div className="text-center py-20 text-red-500 font-semibold">Error: {error}</div>;

  return (
    <div className="w-full max-w-7xl mx-auto px-4 py-8">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-indigo-600 to-purple-700 py-16 px-6 rounded-3xl text-center text-white mb-12 shadow-2xl">
        <h1 className="text-4xl md:text-5xl font-extrabold mb-4">Premium Home Services</h1>
        <p className="text-lg opacity-90 mb-8">Fast, secure, and reliable professionals at your doorstep.</p>
        
        <div className="relative w-full max-w-lg mx-auto">
          <input
            type="text"
            placeholder="Search for services..."
            className="w-full p-4 pl-6 rounded-full text-gray-900 shadow-xl focus:outline-none focus:ring-4 focus:ring-indigo-300 transition-all duration-300"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </section>

      {/* Category Filter */}
      <div className="flex flex-wrap gap-3 mb-10 justify-center">
        {categories.map(cat => (
          <button 
            key={cat}
            onClick={() => { setCategory(cat); setPage(1); }}
            className={`px-6 py-2 rounded-full font-medium transition ${category === cat ? 'bg-indigo-600 text-white shadow-lg' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Services Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {filteredServices.length > 0 ? (
          filteredServices.map((s) => <ServiceCard key={s._id} service={s} />)
        ) : (
          <p className="col-span-full text-center text-gray-500 text-xl">Koi service match nahi hui.</p>
        )}
      </div>

      {/* Pagination */}
      <div className="mt-12 flex justify-center items-center gap-6">
        <button 
          disabled={page === 1} 
          onClick={() => setPage(page - 1)}
          className="px-6 py-2 bg-gray-800 text-white rounded-lg disabled:opacity-50"
        >Prev</button>
        <span className="font-bold text-gray-700">Page {page} of {totalPages}</span>
        <button 
          disabled={page === totalPages} 
          onClick={() => setPage(page + 1)}
          className="px-6 py-2 bg-indigo-600 text-white rounded-lg disabled:opacity-50"
        >Next</button>
      </div>
    </div>
  );
}