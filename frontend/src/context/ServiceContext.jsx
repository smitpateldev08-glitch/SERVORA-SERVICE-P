import { createContext, useState } from 'react';

export const ServiceContext = createContext();

export const ServiceProvider = ({ children }) => {
  const [wishlist, setWishlist] = useState([]);
  const [compareList, setCompareList] = useState([]);

  const toggleWishlist = (service) => {
    setWishlist(prev => prev.find(item => item.id === service.id) 
      ? prev.filter(item => item.id !== service.id) 
      : [...prev, service]);
  };

  const toggleCompare = (service) => {
    setCompareList(prev => prev.find(item => item.id === service.id) 
      ? prev.filter(item => item.id !== service.id) 
      : prev.length < 3 ? [...prev, service] : prev);
  };

  return (
    <ServiceContext.Provider value={{ wishlist, toggleWishlist, compareList, toggleCompare }}>
      {children}
    </ServiceContext.Provider>
  );
};