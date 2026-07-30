import React, { useState, useContext } from "react";
import { ShoppingCart, Check, Heart, GitCompare } from "lucide-react"; 
import { motion } from "framer-motion";
import { useNavigate, Link } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { ServiceContext } from "../context/ServiceContext"; 
import { toast } from "react-hot-toast";
import StarRating from "./StarRating";

export default function ServiceCard({ service }) {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  
  // Context se wishlist aur compare functions nikale
  const { toggleWishlist, toggleCompare, wishlist, compareList } = useContext(ServiceContext);

  const [isAdding, setIsAdding] = useState(false);
  const [isBooking, setIsBooking] = useState(false);

  if (!service) return null;

  // Destructuring
  const {
    _id,
    title,
    name,
    rating,
    price,
    images, // Fixed: image ki jagah images use kiya
    category,
    description,
    isVerified,
    providerName,
    providerId,
  } = service;

  // Wishlist aur Compare state check
  const isLiked = wishlist.find(item => item.id === service.id || item._id === _id);
  const isCompared = compareList.find(item => item.id === service.id || item._id === _id);

  const displayTitle = title || name || "Professional Service";
  const displayPrice = price || 0;
  const displayRating = rating || 4.8;
  const categoryName = typeof category === "object" ? category?.name : category || "Service";

  // FIXED: Image URL logic based on images array
  const imageUrl = (images && images.length > 0) 
    ? images[0].url 
    : "https://placehold.co/400x300?text=Service+Unavailable";

  const handleAddToCart = (e) => {
    e.stopPropagation();
    addToCart(service);
    setIsAdding(true);
    toast.success(`${displayTitle} added to cart!`);
    setTimeout(() => setIsAdding(false), 2000);
  };

  const handleBooking = (e) => {
    e.stopPropagation();
    setIsBooking(true);
    setTimeout(() => {
      navigate(`/service-details/${_id}`);
      setIsBooking(false);
    }, 1500);
  };

  return (
    <motion.div
      whileHover={{ y: -10 }}
      className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg overflow-hidden border border-gray-100 dark:border-gray-700 transition-all duration-300 flex flex-col h-full"
    >
      {/* Image Section */}
      <div
        className="relative h-48 w-full overflow-hidden cursor-pointer"
        onClick={() => navigate(`/service-details/${_id}`)}
      >
        <img
          src={imageUrl}
          alt={displayTitle}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 hover:scale-105"
          onError={(e) => { e.target.src = "https://placehold.co/400x300?text=Service+Unavailable"; }}
        />
        
        {/* Wishlist and Compare Buttons on Image */}
        <div className="absolute top-3 right-3 flex flex-col gap-2">
            <button onClick={(e) => { e.stopPropagation(); toggleWishlist(service); }} className="bg-white/80 p-2 rounded-full hover:bg-white">
                <Heart size={16} fill={isLiked ? "red" : "none"} color={isLiked ? "red" : "black"} />
            </button>
            <button onClick={(e) => { e.stopPropagation(); toggleCompare(service); }} className="bg-white/80 p-2 rounded-full hover:bg-white">
                <GitCompare size={16} color={isCompared ? "purple" : "black"} />
            </button>
        </div>

        <div className="absolute top-3 left-3 bg-white/90 dark:bg-gray-900/90 backdrop-blur px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider text-purple-700 dark:text-purple-400">
          {categoryName}
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 flex-grow flex flex-col justify-between">
        <div className="cursor-pointer" onClick={() => navigate(`/service-details/${_id}`)}>
          <div className="flex justify-between items-start mb-1">
            <h3 className="font-bold text-gray-900 dark:text-white leading-tight hover:text-purple-700 dark:hover:text-purple-400 line-clamp-1">
              {displayTitle}
            </h3>
            {isVerified && (
              <span className="bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ml-2 flex-shrink-0">
                Verified
              </span>
            )}
          </div>

          {providerName && providerId && (
            <Link to={`/provider/${providerId}`} className="text-xs text-blue-500 dark:text-blue-400 hover:underline mb-2 block" onClick={(e) => e.stopPropagation()}>
              by {providerName}
            </Link>
          )}

          <p className="text-gray-500 dark:text-gray-400 text-xs line-clamp-2 mb-3">
            {description || "No description available."}
          </p>

          <div className="mb-4">
            <StarRating rating={displayRating} />
          </div>
        </div>

        {/* Footer with Price and Actions */}
        <div className="pt-3 border-t border-gray-100 dark:border-gray-700">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] text-gray-400 font-bold uppercase">Price</span>
            <span className="text-lg font-black text-gray-900 dark:text-white">
              ₹{displayPrice.toLocaleString()}
            </span>
          </div>

          <div className="flex gap-2">
            <button
              onClick={handleAddToCart}
              className={`p-3 rounded-xl transition-all duration-300 flex-shrink-0 ${
                isAdding ? "bg-green-500 text-white" : "bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-purple-50 hover:text-purple-700"
              }`}
              disabled={isAdding}
            >
              {isAdding ? <Check size={18} /> : <ShoppingCart size={18} />}
            </button>

            <button
              onClick={handleBooking}
              disabled={isBooking}
              className="flex-grow bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold py-3 rounded-xl transition-all shadow-sm flex items-center justify-center gap-2"
            >
              {isBooking ? <span className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full" /> : "Book Now"}
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  );
}