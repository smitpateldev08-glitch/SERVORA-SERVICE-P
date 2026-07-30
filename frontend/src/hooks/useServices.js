import { useState, useMemo } from 'react';

export const useServices = (services) => {
  // State management
  const [sort, setSort] = useState('price'); // 'price' or 'rating'
  const [filterLoc, setFilterLoc] = useState('All');
  const [category, setCategory] = useState('All');
  const [minRating, setMinRating] = useState(0);

  // Data processing logic
  const processedData = useMemo(() => {
    // Safety check: Agar services null/undefined ho toh empty array
    const dataArray = services || [];
    
    // Original array ko mutate na karne ke liye spread operator use kiya
    let data = [...dataArray];

    // Filters
    if (filterLoc !== 'All') {
      data = data.filter(s => s.location === filterLoc);
    }
    if (category !== 'All') {
      data = data.filter(s => s.category === category);
    }
    if (minRating > 0) {
      data = data.filter(s => s.rating >= parseFloat(minRating));
    }

    // Sorting
    data.sort((a, b) => {
      return sort === 'price' 
        ? a.price - b.price 
        : b.rating - a.rating;
    });
    
    return data;
  }, [services, sort, filterLoc, category, minRating]);

  // Return values (States aur Setters dono)
  return { 
    processedData, 
    sort, 
    setSort, 
    filterLoc, 
    setFilterLoc, 
    category, 
    setCategory, 
    minRating, 
    setMinRating 
  };
};