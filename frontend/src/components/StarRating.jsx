import React from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ rating, totalStars = 5, size = 16 }) => {
  return (
    <div className="flex items-center gap-0.5">
      {[...Array(totalStars)].map((_, index) => {
        const fillValue = index + 1;
        return (
          <Star
            key={index}
            size={size}
            className={`${
              fillValue <= Math.round(rating)
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            }`}
          />
        );
      })}
      <span className="ml-2 text-xs font-bold text-gray-600">{rating || 0}</span>
    </div>
  );
};

export default StarRating;