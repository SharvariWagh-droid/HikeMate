import { Link } from 'react-router-dom';
import { ArrowRight, CloudSun, Compass, NotebookPen } from 'lucide-react';
import TrailCard, { TrailCardSkeleton } from '../components/TrailCard.jsx';
import { ErrorState } from '../components/ui/States.jsx';
import { buttonClasses } from '../components/ui/buttonStyles.js';
import { useAuth } from '../context/AuthContext.jsx';
import TrailPhoto, { PhotoCredit } from '../components/TrailPhoto.jsx';
import { useTrail, useTrails, useTrailsBySlug } from '../hooks/useTrails.js';

// The trail whose photo fills the landing page hero.
const HERO_TRAIL = 'rajgad';

// Hand-picked classics shown on the landing page.
const FEATURED = ['kedarkantha', 'kalsubai', 'sandakphu'];

const STEPS = [
  {
    icon: Compass,
    title: 'Discover a trail',
    text: 'Search well-known treks across India by difficulty, distance, state and season.',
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
  const { data: heroTrail } = useTrail(HERO_TRAIL);
  return (
    <section className="relative overflow-hidden bg-forest-900 text-sand-50">
      {heroTrail?.photo?.src && (
        <TrailPhoto
          photo={heroTrail.photo}
          alt=""
          eager
          sizes="100vw"
          className="absolute inset-0 h-full w-full"
        />
      )}
      {/* Darkens the photo so the white text keeps strong contrast. */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-forest-950/90 via-forest-950/65 to-forest-950/25"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-4 pb-28 pt-20 sm:px-6 sm:pb-36 sm:pt-28">
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-ember-400">
          Your trail companion across India
        </p>
        <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight sm:text-6xl">
          Find your trail. Pick the perfect day.
        </h1>
        <p className="mt-5 max-w-xl text-lg text-sand-200">
          HikeMate helps you discover treks from the Sahyadri forts to the Himalaya, check if today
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
      {heroTrail?.photo?.src && (
        <div className="absolute bottom-3 right-4 max-w-[90%] text-right text-sand-200/90">
          <Link to={`/trails/${heroTrail.slug}`} className="text-xs font-semibold hover:underline">
            {heroTrail.name}
          </Link>
          <PhotoCredit photo={heroTrail.photo} />
        </div>
      )}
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
              <span className="font-display text-sm text-forest-600 dark:text-sand-400">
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
  // Only show the error when nothing loaded; a single missing trail is just left out.
  const failed = results.every((r) => r.isError) ? results[0] : null;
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
              From the Himalaya to the Sahyadri forts.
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
            results.map((r, i) => {
              if (r.data) return <TrailCard key={FEATURED[i]} trail={r.data} />;
              if (r.isError) return null;
              return <TrailCardSkeleton key={FEATURED[i]} />;
            })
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
