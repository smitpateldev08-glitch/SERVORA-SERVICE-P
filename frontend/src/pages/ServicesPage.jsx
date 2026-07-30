import React, { useCallback, useState, useEffect, useContext } from 'react';
import { useSearchParams } from 'react-router-dom';

// Import Context and Hook
import { ServiceContext } from '../context/ServiceContext';
import { useServices } from '../hooks/useServices';

// Components
import SearchBar from '../components/SearchBar';
import FilterSidebar from '../components/FilterSidebar';
import ServiceList from '../components/ServiceList';
import ServiceModal from '../components/ServiceModal';

const ServicesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedService, setSelectedService] = useState(null);

  // 1. Context se data lo
  const { services, loading } = useContext(ServiceContext);

  // 2. Hook ka use (Data processing ke liye)
  const { 
    processedData, 
    setSort, 
    setFilterLoc, 
    setCategory, 
    setMinRating 
  } = useServices(services);

  // URL se current state nikalna
  const currentPage = parseInt(searchParams.get('page') || '1');
  const searchQuery = searchParams.get('search') || '';

  // 3. Sync logic: URL change hote hi hook ki state update karna
  useEffect(() => {
    setFilterLoc(searchParams.get('location') || 'All');
    setSort(searchParams.get('sort') || 'price');
    setCategory(searchParams.get('category') || 'All');
    setMinRating(searchParams.get('rating') || 0);
  }, [searchParams, setFilterLoc, setSort, setCategory, setMinRating]);

  // 4. Filter update handler
  const updateFilters = useCallback((newParams) => {
    newParams.set('page', '1');
    setSearchParams(newParams);
  }, [setSearchParams]);

  // 5. Page change handler
  const handlePageChange = (newPage) => {
    const newParams = new URLSearchParams(searchParams);
    newParams.set('page', newPage.toString());
    setSearchParams(newParams);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Loading state (Context se aane wale loading state ka use)
  if (loading) {
    return <div className="p-10 text-center text-xl">Loading services...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-purple-900 border-b border-purple-800">
        <div className="container mx-auto px-4 py-12">
          <h1 className="text-4xl font-extrabold text-white mb-3">Our Services</h1>
        </div>
      </div>

      <div className="container mx-auto px-4 py-8">
        {/* Search */}
        <div className="sticky top-20 z-20 mb-8 bg-gray-50/80 dark:bg-gray-900/80 backdrop-blur-md py-2">
          <SearchBar 
            onSearch={(query) => {
                const newParams = new URLSearchParams(searchParams);
                query ? newParams.set('search', query) : newParams.delete('search');
                updateFilters(newParams);
            }} 
            initialQuery={searchQuery}
            placeholder="Search services..." 
          />
        </div>

        <div className="flex flex-col md:flex-row gap-8">
          {/* Sidebar */}
          <aside className="w-full md:w-72 flex-shrink-0">
            <div className="sticky top-32">
              <FilterSidebar 
                searchParams={searchParams} 
                setSearchParams={updateFilters} 
              />
            </div>
          </aside>

          {/* Main List */}
          <main className="flex-grow">
            <ServiceList 
              data={processedData}
              currentPage={currentPage}
              onPageChange={handlePageChange}
              onServiceClick={(service) => setSelectedService(service)}
            />
          </main>
        </div>
      </div>

      {/* Modal for Service Details */}
      {selectedService && (
        <ServiceModal 
          isOpen={!!selectedService} 
          onClose={() => setSelectedService(null)} 
          service={selectedService} 
        />
      )}
    </div>
  );
};

export default ServicesPage;