import React from 'react';
import { Star } from 'lucide-react';
import './StarRatingInput.css';

export default function StarRatingInput({ value, onChange }) {
  const selected = Math.min(5, Math.max(0, Number(value) || 0));
  return (
    <div className="star-rating" role="group" aria-label="Rating">
      {[1, 2, 3, 4, 5].map((i) => {
        const filled = i <= selected;
        return (
          <button
            key={i}
            type="button"
            className={`star-rating__btn ${filled ? 'star-rating__btn--filled' : ''}`}
            onClick={() => onChange(i)}
            aria-label={`${i} of 5 stars`}
            aria-pressed={filled}
          >
            <Star
              size={28}
              className="star-rating__icon"
              fill={filled ? 'currentColor' : 'none'}
              strokeWidth={filled ? 0 : 1.75}
            />
          </button>
        );
      })}
    </div>
  );
}
