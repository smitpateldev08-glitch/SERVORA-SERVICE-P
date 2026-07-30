import React, { useState, useEffect } from 'react';
import { Search } from 'lucide-react';

const SearchBar = ({ 
  onSearch, 
  initialQuery = "", 
  placeholder = "Search services...", 
  delay = 500, 
  minChars = 2 
}) => {
  // 1. Local state (input ke value ke liye)
  const [value, setValue] = useState(initialQuery);

  // 2. Agar bahar se (URL se) initialQuery change hoti hai, toh local state update karo
  useEffect(() => {
    setValue(initialQuery);
  }, [initialQuery]);

  // 3. Debounce logic
  useEffect(() => {
    // Agar user ne abhi type karna shuru kiya hai aur pehli baar load ho raha hai, 
    // toh skip karo agar value same hai
    if (value === initialQuery) return;

    const handler = setTimeout(() => {
      const trimmedValue = value.trim();
      
      // Trigger search if empty (reset) or meets minChars requirement
      if (trimmedValue.length === 0 || trimmedValue.length >= minChars) {
        onSearch(trimmedValue);
      }
    }, delay);

    // Cleanup
    return () => clearTimeout(handler);
  }, [value, onSearch, delay, minChars, initialQuery]);

  return (
    <div className="relative w-full">
      <Search className="absolute left-3 top-3.5 text-gray-400" size={20} />
      <input 
        type="text"
        placeholder={placeholder}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="w-full pl-10 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 outline-none transition-all"
      />
    </div>
  );
};

export default SearchBar;