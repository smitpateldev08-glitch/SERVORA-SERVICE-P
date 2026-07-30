import React, { useState, useEffect } from 'react';
import { useDebounce } from '../hooks/useDebounce'; 

const categories = ['Cleaning', 'Plumbing', 'Electrical', 'Painting', 'Repair'];
const ratings = [5, 4, 3, 2, 1];
const locations = ['Delhi', 'ahmadabad', 'Bangalore', 'chennai', 'Hyderabad'];

const FilterSidebar = ({ searchParams, setSearchParams }) => {
  // searchParams yahan URLSearchParams object ya string ho sakta hai
  const params = new URLSearchParams(searchParams || "");
  
  const [localSearch, setLocalSearch] = useState(params.get('search') || '');
  const debouncedSearch = useDebounce(localSearch, 500);

  // Sync debounced search to URL
  useEffect(() => {
    const newParams = new URLSearchParams(searchParams || "");
    if (debouncedSearch) {
      newParams.set('search', debouncedSearch);
    } else {
      newParams.delete('search');
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  }, [debouncedSearch]); 

  // Generic filter handler
  const handleFilterChange = (key, value) => {
    const newParams = new URLSearchParams(searchParams || "");
    if (value && value !== 'All') {
      newParams.set(key, value);
    } else {
      newParams.delete(key);
    }
    newParams.set('page', '1');
    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setLocalSearch('');
    setSearchParams(new URLSearchParams());
  };

  return (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-3xl border border-gray-100 dark:border-gray-700 shadow-sm sticky top-28 space-y-8">
      <h3 className="font-black text-gray-900 dark:text-white text-lg">Filters</h3>
      
      {/* Search Input */}
      <div>
        <label className="block text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Search</label>
        <input
          type="text"
          placeholder="Service ka naam..."
          className="w-full p-3 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-100 dark:border-gray-600 outline-none focus:ring-2 focus:ring-purple-600 transition"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
        />
      </div>

      {/* Category Filter */}
      <div>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Category</p>
        <div className="space-y-3">
          {categories.map((cat) => (
            <label key={cat} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="radio"
                name="category"
                checked={params.get('category') === cat}
                onChange={() => handleFilterChange('category', cat)}
                className="accent-purple-600 w-4 h-4"
              />
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-purple-600 transition">
                {cat}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Sorting & Location Filters */}
      <div className="space-y-4">
        {/* Sort Filter */}
        <div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Sort By</p>
          <select 
            className="w-full p-3 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-100 dark:border-gray-600 outline-none focus:ring-2 focus:ring-purple-600 transition text-sm text-gray-700 dark:text-gray-200"
            value={params.get('sort') || ''}
            onChange={(e) => handleFilterChange('sort', e.target.value)}
          >
            <option value="">Default</option>
            <option value="price">Price</option>
            <option value="rating">Rating</option>
          </select>
        </div>

        {/* Location Filter */}
        <div>
          <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-2">Location</p>
          <select 
            className="w-full p-3 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-100 dark:border-gray-600 outline-none focus:ring-2 focus:ring-purple-600 transition text-sm text-gray-700 dark:text-gray-200"
            value={params.get('location') || ''}
            onChange={(e) => handleFilterChange('location', e.target.value)}
          >
            <option value="">All Locations</option>
            {locations.map((loc) => (
              <option key={loc} value={loc}>{loc}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Rating Filter */}
      <div>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Min Rating</p>
        <select 
          className="w-full p-3 bg-gray-50 dark:bg-gray-700 rounded-xl border border-gray-100 dark:border-gray-600 outline-none focus:ring-2 focus:ring-purple-600 transition text-sm text-gray-700 dark:text-gray-200"
          value={params.get('rating') || ''}
          onChange={(e) => handleFilterChange('rating', e.target.value)}
        >
          <option value="">All Ratings</option>
          {ratings.map((r) => (
            <option key={r} value={r}>{r}+ Stars</option>
          ))}
        </select>
      </div>

      {/* Clear Button */}
      <button 
        onClick={clearFilters}
        className="w-full py-3 bg-purple-50 dark:bg-purple-900/30 hover:bg-purple-100 text-purple-700 dark:text-purple-300 font-bold text-sm rounded-xl transition duration-200"
      >
        Clear All Filters
      </button>
    </div>
  );
};

export default FilterSidebar;