import { lazy, Suspense } from 'react';
import { useSearchParams } from 'react-router-dom';
import { List, Map as MapIcon, SearchX } from 'lucide-react';
import FilterBar from '../components/FilterBar.jsx';
import { SORT_OPTIONS } from '../components/filterOptions.js';
import Pagination from '../components/Pagination.jsx';
import TrailCard, { TrailCardSkeleton } from '../components/TrailCard.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import { controlClasses } from '../components/ui/Field.jsx';
import { EmptyState, ErrorState } from '../components/ui/States.jsx';
import Button from '../components/ui/Button.jsx';
import { useRegions, useTrails } from '../hooks/useTrails.js';

const TrailMap = lazy(() => import('../components/TrailMap.jsx'));

const PAGE_SIZE = 9;

// All filter state lives in the URL (?q=...&difficulty=Easy,Hard&view=map), so the
// back button works and a filtered list can be bookmarked or shared.
function readFilters(params) {
  const number = (key) => (params.has(key) ? Number(params.get(key)) : undefined);
  return {
    q: params.get('q') ?? '',
    difficulty: params.get('difficulty')?.split(',').filter(Boolean) ?? [],
    region: params.get('region') ?? undefined,
    season: params.get('season') ?? undefined,
    minKm: number('minKm'),
    maxKm: number('maxKm'),
    sort: params.get('sort') ?? 'name',
    page: number('page') ?? 1,
    view: params.get('view') === 'map' ? 'map' : 'list',
  };
}

function writeFilters(filters) {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.difficulty.length) params.set('difficulty', filters.difficulty.join(','));
  if (filters.region) params.set('region', filters.region);
  if (filters.season) params.set('season', filters.season);
  if (filters.minKm !== undefined) params.set('minKm', filters.minKm);
  if (filters.maxKm !== undefined) params.set('maxKm', filters.maxKm);
  if (filters.sort !== 'name') params.set('sort', filters.sort);
  if (filters.page > 1) params.set('page', filters.page);
  if (filters.view === 'map') params.set('view', 'map');
  return params;
}

export default function ExplorePage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filters = readFilters(searchParams);
  const { data: regions } = useRegions();

  const isMap = filters.view === 'map';
  // The map shows every match at once; the list is paginated.
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useTrails({
    q: filters.q,
    difficulty: filters.difficulty,
    region: filters.region,
    season: filters.season,
    minKm: filters.minKm,
    maxKm: filters.maxKm,
    sort: filters.sort,
    page: isMap ? 1 : filters.page,
    limit: isMap ? 50 : PAGE_SIZE,
  });

  // Any filter change goes back to page 1; changing only the page keeps the filters.
  function update(changes) {
    const next = { ...filters, page: 1, ...changes };
    setSearchParams(writeFilters(next), { replace: !('page' in changes) && !('view' in changes) });
  }

  function clearFilters() {
    setSearchParams(
      writeFilters({
        ...readFilters(new URLSearchParams()),
        sort: filters.sort,
        view: filters.view,
      }),
    );
  }

  const total = data?.pagination.total;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-semibold sm:text-4xl">Explore trails</h1>
      <p className="mt-2 text-forest-700 dark:text-sand-300">
        Well-known treks across Maharashtra and the Western Ghats. Distances and heights are
        approximate.
      </p>

      <div className="mt-6">
        <FilterBar filters={filters} regions={regions} onChange={update} onClear={clearFilters} />
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-forest-700 dark:text-sand-300" aria-live="polite">
          {total === undefined
            ? 'Loading trails…'
            : `${total} ${total === 1 ? 'trail' : 'trails'} found`}
        </p>
        <div className="flex items-center gap-2">
          <label htmlFor="sort" className="text-sm text-forest-700 dark:text-sand-300">
            Sort
          </label>
          <select
            id="sort"
            className={`${controlClasses} !w-auto`}
            value={filters.sort}
            onChange={(e) => update({ sort: e.target.value })}
          >
            {SORT_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
          <div
            className="flex rounded-full border border-forest-200 p-0.5 dark:border-forest-700"
            role="group"
            aria-label="View"
          >
            <Button
              variant={isMap ? 'ghost' : 'primary'}
              size="sm"
              aria-pressed={!isMap}
              onClick={() => update({ view: 'list' })}
            >
              <List className="h-4 w-4" aria-hidden="true" /> List
            </Button>
            <Button
              variant={isMap ? 'primary' : 'ghost'}
              size="sm"
              aria-pressed={isMap}
              onClick={() => update({ view: 'map' })}
            >
              <MapIcon className="h-4 w-4" aria-hidden="true" /> Map
            </Button>
          </div>
        </div>
      </div>

      <div className={`mt-6 transition-opacity ${isPlaceholderData ? 'opacity-60' : ''}`}>
        {isError ? (
          <ErrorState title="Could not load trails" error={error} onRetry={refetch} />
        ) : isPending ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }, (_, i) => (
              <TrailCardSkeleton key={i} />
            ))}
          </div>
        ) : data.data.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No trails match these filters"
            message="Try a different search, or widen the distance or season."
            action={
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            }
          />
        ) : isMap ? (
          <Suspense fallback={<Skeleton className="h-[480px]" />}>
            <TrailMap trails={data.data} />
          </Suspense>
        ) : (
          <>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {data.data.map((trail) => (
                <TrailCard key={trail.slug} trail={trail} />
              ))}
            </div>
            <Pagination
              page={data.pagination.page}
              totalPages={data.pagination.totalPages}
              onPageChange={(page) => update({ page })}
            />
          </>
        )}
      </div>
    </div>
  );
}
