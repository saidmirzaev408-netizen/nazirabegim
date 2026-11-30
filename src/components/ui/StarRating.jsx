import { Star } from 'lucide-react';

/**
 * Displays a 1–5 star rating. Screen readers get a text version instead of 5 icons.
 */
export default function StarRating({ rating, max = 5, size = 'h-4 w-4' }) {
  return (
    <div className="flex items-center gap-0.5" role="img" aria-label={`Rated ${rating} out of ${max}`}>
      {Array.from({ length: max }, (_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={`${size} ${
            i < Math.round(rating) ? 'fill-brand-gold text-brand-gold' : 'fill-transparent text-stone-300'
          }`}
        />
      ))}
    </div>
  );
}

