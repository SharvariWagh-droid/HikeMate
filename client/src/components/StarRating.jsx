import { Star } from 'lucide-react';

// Read-only stars, e.g. for a review. Half values are rounded to the nearest star.
export default function StarRating({ value, size = 'h-4 w-4' }) {
  const rounded = Math.round(value);
  return (
    <span
      className="inline-flex items-center gap-0.5"
      role="img"
      aria-label={`${value} out of 5 stars`}
    >
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          aria-hidden="true"
          className={`${size} ${n <= rounded ? 'fill-ember-500 text-ember-500' : 'text-sand-300 dark:text-forest-700'}`}
        />
      ))}
    </span>
  );
}
