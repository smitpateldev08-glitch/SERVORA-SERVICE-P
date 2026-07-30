import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

// Components
import ServiceCard from '../components/ServiceCard';
import ServiceSkeleton from '../components/ServiceSkeleton';
import EmptyState from '../components/EmptyState';

export default function CategoryPage() {
  const { category } = useParams();
  const navigate = useNavigate();
  
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // Filter & Search States
  const [searchTerm, setSearchTerm] = useState("");
  const [priceRange, setPriceRange] = useState(10000);
  const [sortBy, setSortBy] = useState('none');

  useEffect(() => {
    const fetchCategoryServices = async () => {
      try {
        setLoading(true);
        setError(null);
        // API call to fetch services based on category
        const { data } = await axios.get(`/api/services`, { 
          params: { subcategory: category } 
        });
        setServices(data.data || []);
      } catch (err) {
        const message = err.response?.data?.message || "Failed to load services.";
        setError(message);
        toast.error(message);
      } finally {
        setLoading(false);
      }
    };
    
    if (category) fetchCategoryServices();
  }, [category]);

  // Combined Logic: Search + Price Filter + Sorting
  const filteredAndSortedServices = useMemo(() => {
    return [...services]
      .filter(s => 
        s.price <= priceRange && 
        (s.title?.toLowerCase().includes(searchTerm.toLowerCase()) || 
         s.description?.toLowerCase().includes(searchTerm.toLowerCase()))
      )
      .sort((a, b) => {
        if (sortBy === 'lowToHigh') return a.price - b.price;
        if (sortBy === 'highToLow') return b.price - a.price;
        return 0;
      });
  }, [services, priceRange, sortBy, searchTerm]);

  if (loading) return <ServiceSkeleton />;

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header Section */}
        <div className="mb-8">
          <button 
            onClick={() => navigate(-1)} 
            className="text-purple-700 font-bold mb-4 hover:underline flex items-center"
          >
            ← Back
          </button>
          <h1 className="text-4xl font-black capitalize text-gray-900">
            {category?.replace('-', ' ')} Services
          </h1>
        </div>

        {/* Filter & Search Bar Section */}
        <div className="bg-white p-6 rounded-3xl shadow-sm mb-8 grid md:grid-cols-3 gap-6 items-center border border-gray-100">
          {/* Search Input */}
          <div className="md:col-span-1">
            <label className="block text-sm font-bold text-gray-700 mb-2">Search</label>
            <input 
              type="text"
              placeholder="Search services..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full p-3 border-2 border-gray-100 rounded-xl focus:border-purple-600 outline-none"
            />
          </div>

          {/* Price Range */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">
              Max Price (₹{priceRange.toLocaleString()})
            </label>
            <input 
              type="range" min="0" max="10000" step="500" value={priceRange}
              onChange={(e) => setPriceRange(Number(e.target.value))}
              className="w-full h-2 bg-purple-100 rounded-lg appearance-none cursor-pointer accent-purple-700"
            />
          </div>

          {/* Sorting */}
          <div>
            <label className="block text-sm font-bold text-gray-700 mb-2">Sort By</label>
            <select 
              value={sortBy} 
              onChange={(e) => setSortBy(e.target.value)}
              className="w-full p-3 border-2 border-gray-100 rounded-xl font-medium focus:border-purple-600 outline-none"
            >
              <option value="none">Default Ordering</option>
              <option value="lowToHigh">Price: Low to High</option>
              <option value="highToLow">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Results Grid */}
        {error ? (
          <div className="text-center py-20">
            <p className="text-red-500 font-bold mb-4">{error}</p>
            <button onClick={() => window.location.reload()} className="bg-purple-700 text-white px-6 py-2 rounded-xl">Retry</button>
          </div>
        ) : filteredAndSortedServices.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAndSortedServices.map((s) => (
              <ServiceCard key={s._id} service={s} />
            ))}
          </div>
        ) : (
          <div className="py-10">
            <EmptyState message={`No services found matching your criteria.`} />
          </div>
        )}
      </div>
    </div>
  );
}