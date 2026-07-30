import React, { useEffect, useState } from 'react';
import { fetchAllServices } from '../services/api';
import toast from 'react-hot-toast';
import HomeView from './HomeView';

export default function HomeContainer() {
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  // States for Features (Category and Pagination)
  const [category, setCategory] = useState("All"); 
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  const getData = async () => {
    try {
      setLoading(true);
      // API call: category aur page ke saath
      const res = await fetchAllServices({ category, page });
      setServices(res?.data?.data || []);
      setTotalPages(res?.data?.pagination?.totalPages || 1);
    } catch (err) {
      const message = err.response?.data?.message || "Services load karne mein problem aayi!";
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getData();
  }, [category, page]); // Jab category ya page badlega, tabhi data fetch hoga

  return (
    <HomeView 
      services={services} 
      loading={loading} 
      error={error}
      category={category}
      setCategory={setCategory}
      page={page}
      setPage={setPage}
      totalPages={totalPages}
    />
  );
}