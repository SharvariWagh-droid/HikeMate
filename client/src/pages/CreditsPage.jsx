import { Link } from 'react-router-dom';
import Skeleton from '../components/ui/Skeleton.jsx';
import { ErrorState } from '../components/ui/States.jsx';
import TrailPhoto, { PhotoCredit } from '../components/TrailPhoto.jsx';
import { useTrails } from '../hooks/useTrails.js';

// Every photo in HikeMate with its author and licence, as the licences require.
export default function CreditsPage() {
  const { data, isPending, isError, error, refetch } = useTrails({ sort: 'name', limit: 100 });
  const trails = data?.data.filter((t) => t.photo?.src) ?? [];

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">Photo credits</h1>
      <p className="mt-2 max-w-2xl text-forest-700 dark:text-sand-300">
        Trail photos are by photographers who shared them on Wikimedia Commons under open licences.
        Thank you! Images were resized and cropped for this site; versions of CC BY-SA photos are
        shared under the same licence. Follow a link to see the original photo and its full licence.
      </p>

      {isPending && (
        <div className="mt-8 grid gap-4 sm:grid-cols-2" aria-busy="true">
          {[1, 2, 3, 4].map((n) => (
            <Skeleton key={n} className="h-24" />
          ))}
        </div>
      )}
      {isError && (
        <div className="mt-8">
          <ErrorState title="Could not load the credits" error={error} onRetry={refetch} />
        </div>
      )}
      {data && (
        <ul className="mt-8 grid gap-4 sm:grid-cols-2">
          {trails.map((trail) => (
            <li
              key={trail._id}
              className="flex gap-4 rounded-2xl border border-sand-200 bg-white p-3 dark:border-forest-800 dark:bg-forest-900"
            >
              <TrailPhoto
                photo={trail.photo}
                alt=""
                sizes="128px"
                className="h-20 w-28 shrink-0 rounded-xl"
              />
              <div className="min-w-0">
                <Link to={`/trails/${trail.slug}`} className="font-semibold hover:underline">
                  {trail.name}
                </Link>
                <PhotoCredit
                  photo={trail.photo}
                  className="mt-1 text-forest-700 dark:text-sand-300"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
