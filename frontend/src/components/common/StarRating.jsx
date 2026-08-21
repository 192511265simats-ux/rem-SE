import React from 'react';
import { Star } from 'lucide-react';

export const StarRating = ({ rating = 5, max = 5, size = 16, interactive = false, onRatingChange }) => {
  const currentRating = Math.round(rating);

  return (
    <div className="flex items-center gap-0.5">
      {[...Array(max)].map((_, index) => {
        const starNumber = index + 1;
        const isFilled = starNumber <= (rating || 0);

        return (
          <button
            key={index}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onRatingChange && onRatingChange(starNumber)}
            className={`${interactive ? 'cursor-pointer hover:scale-110 transition-transform' : 'cursor-default'} focus:outline-none`}
            aria-label={`${starNumber} Stars`}
          >
            <Star
              size={size}
              className={`${
                isFilled
                  ? 'fill-amber-400 text-amber-400'
                  : 'fill-slate-100 text-slate-300'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
};
