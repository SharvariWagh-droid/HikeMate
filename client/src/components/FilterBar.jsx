import { useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { controlClasses } from './ui/Field.jsx';
import { DIFFICULTIES, DISTANCES, SEASONS } from './filterOptions.js';

const selectClasses = `${controlClasses} !w-auto pr-8`;

// Controlled by the Explore page: `filters` comes from the URL and every change is
// reported through `onChange`, so filtered views can be bookmarked and shared.
export default function FilterBar({ filters, regions = [], onChange, onClear }) {
  const [text, setText] = useState(filters.q ?? '');
  const timer = useRef(null);

  // Wait until the user pauses typing before searching, instead of one request per key.
  function handleSearch(value) {
    setText(value);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => onChange({ q: value.trim() }), 300);
  }

  function toggleDifficulty(level) {
    const current = filters.difficulty ?? [];
    const next = current.includes(level) ? current.filter((d) => d !== level) : [...current, level];
    onChange({ difficulty: next });
  }

  const distanceValue =
    filters.minKm === undefined && filters.maxKm === undefined
      ? ''
      : `${filters.minKm ?? 0}-${filters.maxKm ?? ''}`;

  function handleDistance(value) {
    const [min, max] = value.split('-');
    onChange({ minKm: value ? Number(min) : undefined, maxKm: max ? Number(max) : undefined });
  }

  const active =
    Boolean(filters.q) ||
    (filters.difficulty?.length ?? 0) > 0 ||
    Boolean(filters.region) ||
    Boolean(filters.season) ||
    distanceValue !== '';

  return (
    <div
      role="search"
      className="rounded-2xl border border-sand-200 bg-white p-4 shadow-card dark:border-forest-800 dark:bg-forest-900"
    >
      <label htmlFor="trail-search" className="sr-only">
        Search trails
      </label>
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-forest-400"
          aria-hidden="true"
        />
        <input
          id="trail-search"
          type="search"
          placeholder="Search by trail, region or state"
          value={text}
          onChange={(e) => handleSearch(e.target.value)}
          className={`${controlClasses} pl-9`}
        />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">Difficulty</legend>
          {DIFFICULTIES.map((level) => {
            const pressed = filters.difficulty?.includes(level) ?? false;
            return (
              <button
                key={level}
                type="button"
                aria-pressed={pressed}
                onClick={() => toggleDifficulty(level)}
                className={`rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
                  pressed
                    ? 'border-forest-700 bg-forest-700 text-sand-50 dark:border-forest-400 dark:bg-forest-500 dark:text-forest-950'
                    : 'border-forest-200 text-forest-700 hover:bg-forest-50 dark:border-forest-700 dark:text-sand-200 dark:hover:bg-forest-800'
                }`}
              >
                {level}
              </button>
            );
          })}
        </fieldset>

        <label className="sr-only" htmlFor="filter-distance">
          Distance
        </label>
        <select
          id="filter-distance"
          className={selectClasses}
          value={distanceValue}
          onChange={(e) => handleDistance(e.target.value)}
        >
          {DISTANCES.map((d) => (
            <option key={d.value} value={d.value}>
              {d.label}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="filter-region">
          Region
        </label>
        <select
          id="filter-region"
          className={selectClasses}
          value={filters.region ?? ''}
          onChange={(e) => onChange({ region: e.target.value || undefined })}
        >
          <option value="">All regions</option>
          {regions.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="filter-season">
          Best season
        </label>
        <select
          id="filter-season"
          className={selectClasses}
          value={filters.season ?? ''}
          onChange={(e) => onChange({ season: e.target.value || undefined })}
        >
          <option value="">Any season</option>
          {SEASONS.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        {active && (
          <button
            type="button"
            onClick={() => {
              setText('');
              clearTimeout(timer.current);
              onClear();
            }}
            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm font-medium text-ember-700 dark:text-ember-400 hover:bg-ember-50 dark:hover:bg-forest-800"
          >
            <X className="h-4 w-4" aria-hidden="true" /> Clear filters
          </button>
        )}
      </div>
    </div>
  );
}
