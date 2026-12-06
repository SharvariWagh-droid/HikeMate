import { Link } from 'react-router-dom';
import { ArrowRight, CloudSun, Compass, NotebookPen } from 'lucide-react';
import TrailCard, { TrailCardSkeleton } from '../components/TrailCard.jsx';
import { ErrorState } from '../components/ui/States.jsx';
import { buttonClasses } from '../components/ui/buttonStyles.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useTrails, useTrailsBySlug } from '../hooks/useTrails.js';

// Hand-picked classics shown on the landing page.
const FEATURED = ['kalsubai', 'harishchandragad', 'rajmachi'];

const STEPS = [
  {
    icon: Compass,
    title: 'Discover a trail',
    text: 'Search well-known treks across the Western Ghats by difficulty, distance, region and season.',
  },
  {
    icon: CloudSun,
    title: 'Pick the right day',
    text: 'A 7-day forecast scores each day for rain, wind, heat and storms, and points out the best one.',
  },
  {
    icon: NotebookPen,
    title: 'Log it and grow',
    text: 'Record every summit, set a yearly goal, and watch your distance, climbing and badges add up.',
  },
];

function Hero() {
  const { user } = useAuth();
  const { data } = useTrails({ limit: 1 });
  return (
    <section className="relative overflow-hidden bg-forest-900 text-sand-50">
      <svg
        viewBox="0 0 1440 320"
        preserveAspectRatio="none"
        className="absolute inset-x-0 bottom-0 h-48 w-full sm:h-64"
        aria-hidden="true"
      >
        <path
          d="M0 320 L0 210 L180 120 L330 190 L520 70 L700 170 L860 100 L1040 180 L1220 90 L1440 170 L1440 320 Z"
          fill="#24553a"
        />
        <path
          d="M0 320 L0 250 L240 180 L420 240 L640 160 L860 240 L1080 190 L1300 250 L1440 220 L1440 320 Z"
          fill="#1f4430"
        />
        <path
          d="M0 320 L0 290 L300 250 L560 290 L820 260 L1100 295 L1440 265 L1440 320 Z"
          fill="#0c1d14"
        />
      </svg>
      <div
        className="absolute right-[12%] top-16 hidden h-20 w-20 rounded-full bg-ember-500/90 blur-[1px] sm:block"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-48 pt-20 sm:px-6 sm:pb-64 sm:pt-28">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-ember-400">
          Western Ghats trail companion
        </p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight sm:text-6xl">
          Find your trail. Pick the perfect day.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-sand-200">
          HikeMate helps you discover treks across Maharashtra and the Western Ghats, check if today
          is a good day to go, and keep a log of every summit.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/explore" className={buttonClasses('accent', 'lg')}>
            Explore trails <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Link>
          <Link
            to={user ? '/dashboard' : '/login'}
            className={buttonClasses(
              'secondary',
              'lg',
              '!border-sand-200/40 !bg-transparent !text-sand-50 hover:!bg-forest-800',
            )}
          >
            {user ? 'Your progress' : 'Start your hiking log'}
          </Link>
        </div>
        {data && (
          <p className="mt-6 text-sm text-sand-300">
            {data.pagination.total} curated treks · live 7-day forecasts · free to use
          </p>
        )}
      </div>
    </section>
  );
}

function HowItWorks() {
  return (
    <section aria-labelledby="how-heading" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <h2 id="how-heading" className="text-3xl font-semibold sm:text-4xl">
        How HikeMate works
      </h2>
      <ol className="mt-10 grid gap-6 md:grid-cols-3">
        {STEPS.map(({ icon: Icon, title, text }, i) => (
          <li
            key={title}
            className="rounded-2xl border border-sand-200 bg-white p-6 shadow-card dark:border-forest-800 dark:bg-forest-900"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-forest-100 text-forest-700 dark:bg-forest-800 dark:text-forest-200">
                <Icon className="h-6 w-6" aria-hidden="true" />
              </span>
              <span className="font-display text-sm text-forest-500 dark:text-sand-400">
                Step {i + 1}
              </span>
            </div>
            <h3 className="mt-4 text-xl font-semibold">{title}</h3>
            <p className="mt-2 text-forest-700 dark:text-sand-300">{text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function FeaturedTrails() {
  const results = useTrailsBySlug(FEATURED);
  const failed = results.find((r) => r.isError);
  return (
    <section
      aria-labelledby="featured-heading"
      className="bg-sand-100/70 py-20 dark:bg-forest-900/40"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="featured-heading" className="text-3xl font-semibold sm:text-4xl">
              Featured trails
            </h2>
            <p className="mt-2 text-forest-700 dark:text-sand-300">
              Three Sahyadri classics to start with.
            </p>
          </div>
          <Link to="/explore" className={buttonClasses('ghost', 'md')}>
            See all trails <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {failed ? (
            <div className="sm:col-span-2 lg:col-span-3">
              <ErrorState
                title="Could not load featured trails"
                error={failed.error}
                onRetry={() => results.forEach((r) => r.refetch())}
              />
            </div>
          ) : (
            results.map((r, i) =>
              r.data ? (
                <TrailCard key={FEATURED[i]} trail={r.data} />
              ) : (
                <TrailCardSkeleton key={FEATURED[i]} />
              ),
            )
          )}
        </div>
      </div>
    </section>
  );
}

export default function HomePage() {
  return (
    <>
      <Hero />
      <HowItWorks />
      <FeaturedTrails />
    </>
  );
}
