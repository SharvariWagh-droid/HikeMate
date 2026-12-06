import { lazy, Suspense } from 'react';
import { Link } from 'react-router-dom';
import { Footprints } from 'lucide-react';
import GoalCard from '../components/dashboard/GoalCard.jsx';
import HikeHistory from '../components/dashboard/HikeHistory.jsx';
import { BadgesCard, RecordsCard } from '../components/dashboard/RecordsCard.jsx';
import StatTiles from '../components/dashboard/StatTiles.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import { EmptyState, ErrorState } from '../components/ui/States.jsx';
import { buttonClasses } from '../components/ui/buttonStyles.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useHikeStats, useHikes } from '../hooks/useHikes.js';

// Recharts is the biggest library in the app, so the charts load only when needed.
const ProgressCharts = lazy(() => import('../components/dashboard/ProgressCharts.jsx'));

function DashboardSkeleton() {
  return (
    <div className="space-y-6" aria-busy="true" aria-label="Loading your dashboard">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <Skeleton key={n} className="h-28" />
        ))}
      </div>
      <Skeleton className="h-80" />
      <Skeleton className="h-48" />
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const stats = useHikeStats();
  const hikes = useHikes();
  const firstName = user.displayName?.split(' ')[0];

  let content;
  if (stats.isPending || hikes.isPending) {
    content = <DashboardSkeleton />;
  } else if (stats.isError || hikes.isError) {
    content = (
      <ErrorState
        title="Could not load your dashboard"
        error={stats.error ?? hikes.error}
        onRetry={() => {
          stats.refetch();
          hikes.refetch();
        }}
      />
    );
  } else if (hikes.data.length === 0) {
    content = (
      <EmptyState
        icon={Footprints}
        title="No hikes logged yet"
        message="Find a trail, and after your hike press “Mark as completed”. Your stats, charts and badges will appear here."
        action={
          <Link to="/explore" className={buttonClasses('accent')}>
            Explore trails
          </Link>
        }
      />
    );
  } else {
    content = (
      <div className="space-y-6">
        <StatTiles stats={stats.data} />
        <Suspense fallback={<Skeleton className="h-80" />}>
          <ProgressCharts stats={stats.data} />
        </Suspense>
        <div className="grid gap-6 md:grid-cols-2">
          <GoalCard uid={user.uid} hikesThisYear={stats.data.hikesThisYear} />
          <RecordsCard stats={stats.data} />
        </div>
        <BadgesCard badges={stats.data.badges} />
        <section aria-labelledby="history-heading">
          <h2 id="history-heading" className="mb-4 text-2xl font-semibold">
            Hike history
          </h2>
          <HikeHistory hikes={hikes.data} />
        </section>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="font-display text-3xl font-semibold sm:text-4xl">
        {firstName ? `Hi ${firstName}, here is your progress` : 'Your progress'}
      </h1>
      <p className="mb-8 mt-2 text-forest-700 dark:text-sand-300">
        Every completed hike adds to your totals, streak and badges.
      </p>
      {content}
    </div>
  );
}
