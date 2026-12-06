import { useId } from 'react';
import { Star } from 'lucide-react';

// A 1-5 star picker made of real radio buttons, so it works with the keyboard (arrow keys)
// and screen readers; the stars are only the visual layer.
export default function StarInput({ label, value, onChange, error }) {
  const name = useId();
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-forest-800 dark:text-sand-200">
        {label}
      </legend>
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((n) => (
          <label
            key={n}
            className="cursor-pointer rounded-md has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ember-500"
          >
            <input
              type="radio"
              name={name}
              value={n}
              checked={value === n}
              onChange={() => onChange(n)}
              className="sr-only"
            />
            <span className="sr-only">
              {n} {n === 1 ? 'star' : 'stars'}
            </span>
            <Star
              aria-hidden="true"
              className={`h-7 w-7 transition-colors ${
                value >= n
                  ? 'fill-ember-500 text-ember-500'
                  : 'text-sand-300 hover:text-ember-400 dark:text-forest-600'
              }`}
            />
          </label>
        ))}
      </div>
      {error && (
        <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      )}
    </fieldset>
  );
}
