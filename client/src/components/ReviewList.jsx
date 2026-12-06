import { MessageSquare } from 'lucide-react';
import Skeleton from './ui/Skeleton.jsx';
import { EmptyState, ErrorState } from './ui/States.jsx';
import StarRating from './StarRating.jsx';
import { formatDate } from '../lib/format.js';
import { useReviews } from '../hooks/useTrailExtras.js';

// Community reviews with the average rating. `children` is where the review form goes.
export default function ReviewList({ slug, children }) {
  const { data, isPending, isError, error, refetch } = useReviews(slug);

  return (
    <section aria-labelledby="reviews-heading">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="reviews-heading" className="text-2xl font-semibold">
          Reviews
        </h2>
        {data?.summary.ratingCount > 0 && (
          <div className="flex items-center gap-2">
            <StarRating value={data.summary.ratingAvg} size="h-5 w-5" />
            <span className="font-semibold">{data.summary.ratingAvg.toFixed(1)}</span>
            <span className="text-sm text-forest-600 dark:text-sand-400">
              ({data.summary.ratingCount} {data.summary.ratingCount === 1 ? 'review' : 'reviews'})
            </span>
          </div>
        )}
      </div>

      {children}

      <div className="mt-6">
        {isPending ? (
          <div className="space-y-4">
            <Skeleton className="h-24" />
            <Skeleton className="h-24" />
          </div>
        ) : isError ? (
          <ErrorState title="Could not load reviews" error={error} onRetry={refetch} />
        ) : data.data.length === 0 ? (
          <EmptyState
            icon={MessageSquare}
            title="No reviews yet"
            message="Hiked this trail? Share how it went to help others plan."
          />
        ) : (
          <ul className="space-y-4">
            {data.data.map((review) => (
              <li
                key={review._id}
                className="rounded-2xl border border-sand-200 bg-white p-4 dark:border-forest-800 dark:bg-forest-900"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="font-semibold">
                    {review.userName}
                    {review.isMine && (
                      <span className="ml-2 text-xs font-normal text-ember-700 dark:text-ember-400">
                        (you)
                      </span>
                    )}
                  </p>
                  <span className="text-xs text-forest-600 dark:text-sand-400">
                    {formatDate(review.createdAt)}
                  </span>
                </div>
                <div className="mt-1">
                  <StarRating value={review.rating} />
                </div>
                {review.comment && (
                  <p className="mt-2 text-sm text-forest-800 dark:text-sand-200">
                    {review.comment}
                  </p>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
