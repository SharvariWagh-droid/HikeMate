import { Link } from 'react-router-dom';
import { Bookmark } from 'lucide-react';
import TrailCard, { TrailCardSkeleton } from '../components/TrailCard.jsx';
import { EmptyState, ErrorState } from '../components/ui/States.jsx';
import { buttonClasses } from '../components/ui/buttonStyles.js';
import { useWishlist } from '../hooks/useWishlist.js';

export default function WishlistPage() {
  const { data, isPending, isError, error, refetch } = useWishlist();
  // A saved trail that was later removed from the dataset comes back without trail data.
  const trails = data?.map((item) => item.trail).filter(Boolean) ?? [];

  let content;
  if (isPending) {
    content = (
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
        {[1, 2, 3].map((n) => (
          <TrailCardSkeleton key={n} />
        ))}
      </div>
    );
  } else if (isError) {
    content = <ErrorState title="Could not load your wishlist" error={error} onRetry={refetch} />;
  } else if (trails.length === 0) {
    content = (
      <EmptyState
        icon={Bookmark}
        title="Your wishlist is empty"
        message="Press “Save for later” on any trail to keep it here for your next weekend plan."
        action={
          <Link to="/explore" className={buttonClasses('accent')}>
            Explore trails
          </Link>
        }
      />
    );
  } else {
    content = (
      <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {trails.map((trail) => (
          <li key={trail._id}>
            <TrailCard trail={trail} />
          </li>
        ))}
      </ul>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">Wishlist</h1>
      <p className="mb-8 mt-2 text-forest-700 dark:text-sand-300">
        {trails.length > 0
          ? `${trails.length} ${trails.length === 1 ? 'trail' : 'trails'} saved for later. Open one to check the forecast.`
          : 'Trails you want to hike next.'}
      </p>
      {content}
    </div>
  );
}
