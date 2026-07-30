import React from "react";
import { Search, MapPin, Mic } from "lucide-react";

export default function Hero({ 
  searchQuery, 
  setSearchQuery, 
  selectedCity, 
  setSelectedCity,
  setCategory, 
  onSearch 
}) {
  
  const handleTagClick = (tag) => {
    setSearchQuery(tag);
    if (setCategory) setCategory(tag);
  };

  const handleVoiceSearch = () => {
    console.log("Voice search activated!");
    alert("Voice search activated!"); 
  };

  return (
    <section className="relative bg-white dark:bg-gray-950 py-16 px-6 md:py-24 md:px-12 text-center overflow-hidden transition-colors duration-500">
      
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-purple-200 dark:bg-purple-900/20 rounded-full blur-[100px] opacity-50 -z-10 animate-pulse"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-purple-300 dark:bg-blue-900/20 rounded-full blur-[120px] opacity-40 -z-10 animate-pulse delay-1000"></div>

      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Main Heading */}
        <h1 className="text-4xl md:text-6xl font-black text-gray-900 dark:text-white tracking-tight leading-tight">
          Home services, <span className="text-purple-700 dark:text-purple-400">on demand.</span>
        </h1>
        
        <p className="text-gray-500 dark:text-gray-400 text-lg md:text-xl max-w-2xl mx-auto font-medium">
          Find trusted professionals for cleaning, plumbing, beauty, and much more.
        </p>

        {/* Search & Location Bar */}
        <div className="mt-8 max-w-2xl mx-auto bg-white dark:bg-gray-900 shadow-2xl shadow-purple-100 dark:shadow-none border border-gray-100 dark:border-gray-800 rounded-2xl p-2 flex flex-col sm:flex-row items-center gap-2 transition-all">
          
          {/* City Selector */}
          <div className="flex items-center gap-2 px-4 py-3 w-full sm:w-1/3 border-b sm:border-b-0 sm:border-r border-gray-100 dark:border-gray-800">
            <MapPin className="text-purple-600 dark:text-purple-400 shrink-0" size={20} />
            <select 
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="w-full text-gray-900 dark:text-white font-bold bg-transparent focus:outline-none cursor-pointer text-sm"
            >
              <option className="bg-white dark:bg-gray-900" value="Delhi NCR">Delhi NCR</option>
              <option className="bg-white dark:bg-gray-900" value="Baroda">Baroda</option>
              <option className="bg-white dark:bg-gray-900" value="Ahmedabad">Ahmedabad</option>
              <option className="bg-white dark:bg-gray-900" value="Bengaluru">Bengaluru</option>
            </select>
          </div>

          {/* Search Input */}
          <div className="flex items-center gap-2 px-4 py-3 w-full sm:w-2/3">
            <Search className="text-gray-400 shrink-0" size={20} />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search for salon, cleaning, electrician..." 
              className="w-full text-gray-800 dark:text-gray-200 bg-transparent focus:outline-none text-sm placeholder-gray-400 font-medium"
            />
            <button 
              onClick={handleVoiceSearch} 
              className="text-gray-400 hover:text-purple-600 transition-colors p-1"
            >
              <Mic size={20} />
            </button>
          </div>

          {/* Search Button */}
          <button 
            onClick={onSearch}
            className="w-full sm:w-auto bg-purple-700 hover:bg-purple-800 text-white font-bold px-8 py-3 rounded-xl transition-all text-sm shrink-0 shadow-lg shadow-purple-200 dark:shadow-none cursor-pointer"
          >
            Search
          </button>
        </div>

        {/* Popular Tags */}
        <div className="pt-4 flex flex-wrap justify-center items-center gap-3 text-xs md:text-sm text-gray-500">
          <span className="font-semibold text-gray-400 dark:text-gray-500">Popular:</span>
          {["Salon", "AC Repair", "Cleaning"].map((tag) => (
            <button
              key={tag}
              onClick={() => handleTagClick(tag)}
              className="bg-white dark:bg-gray-800 hover:bg-purple-50 dark:hover:bg-purple-900/30 border border-gray-200 dark:border-gray-700 hover:border-purple-300 dark:hover:border-purple-700 px-4 py-2 rounded-full font-bold transition-all text-gray-600 dark:text-gray-300 shadow-sm cursor-pointer"
            >
              {tag}
            </button>
          ))}
        </div>

        {/* Trust Indicators */}
        <div className="mt-8 flex items-center justify-center gap-4 text-gray-500 dark:text-gray-400 text-sm font-medium">
          <div className="flex -space-x-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="w-8 h-8 rounded-full border-2 border-white dark:border-gray-950 bg-gray-300" />
            ))}
          </div>
          <p>Join 5,000+ people who found their perfect pro!</p>
        </div>
      </div>
    </section>
  );
}