import { lazy, Suspense } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  CalendarDays,
  Clock,
  Info,
  MapPin,
  Mountain,
  Route,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import Badge from '../components/ui/Badge.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import { ErrorState } from '../components/ui/States.jsx';
import { difficultyTone } from '../components/ui/difficulty.js';
import ForecastPanel from '../components/ForecastPanel.jsx';
import ReviewForm from '../components/ReviewForm.jsx';
import ReviewList from '../components/ReviewList.jsx';
import TrailActions from '../components/TrailActions.jsx';
import TrailPhoto, { PhotoCredit } from '../components/TrailPhoto.jsx';
import StarRating from '../components/StarRating.jsx';
import NotFoundPage from './NotFoundPage.jsx';
import { useTrail } from '../hooks/useTrails.js';
import { formatDuration, formatHours, formatKm, formatMeters } from '../lib/format.js';

const TrailMap = lazy(() => import('../components/TrailMap.jsx'));

function Stat({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl bg-sand-100/70 p-3 dark:bg-forest-800/60">
      <dt className="flex items-center gap-1.5 text-xs text-forest-600 dark:text-sand-400">
        <Icon className="h-3.5 w-3.5" aria-hidden="true" /> {label}
      </dt>
      <dd className="mt-1 text-lg font-semibold">{value}</dd>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6" role="status" aria-label="Loading trail">
      <Skeleton className="h-5 w-32" />
      <Skeleton className="mt-4 aspect-[4/3] w-full rounded-3xl sm:aspect-[21/9]" />
      <Skeleton className="mt-6 h-10 w-80 max-w-full" />
      <Skeleton className="mt-3 h-5 w-56" />
      <div className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-5">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-20" />
        ))}
      </div>
      <Skeleton className="mt-8 h-64" />
    </div>
  );
}

export default function TrailDetailPage() {
  const { slug } = useParams();
  const { data: trail, isPending, isError, error, refetch } = useTrail(slug);

  if (isPending) return <DetailSkeleton />;
  if (isError && error.status === 404) return <NotFoundPage />;
  if (isError) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <ErrorState title="Could not load this trail" error={error} onRetry={refetch} />
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <Link
        to="/explore"
        className="inline-flex items-center gap-1 text-sm font-medium text-forest-700 hover:underline dark:text-sand-300"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All trails
      </Link>

      {trail.photo?.src && (
        <figure className="mt-4">
          <TrailPhoto
            photo={trail.photo}
            eager
            sizes="(min-width: 1152px) 1104px, 100vw"
            className="aspect-[4/3] w-full rounded-3xl bg-sand-200 sm:aspect-[21/9] dark:bg-forest-800"
          />
          <figcaption>
            <PhotoCredit
              photo={trail.photo}
              className="mt-2 text-right text-forest-600 dark:text-sand-400"
            />
          </figcaption>
        </figure>
      )}

      <header className="mt-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone={difficultyTone[trail.difficulty]}>{trail.difficulty}</Badge>
          {trail.ratingCount > 0 && (
            <span className="flex items-center gap-1 text-sm">
              <StarRating value={trail.ratingAvg} />
              <span className="font-semibold">{trail.ratingAvg.toFixed(1)}</span>
              <span className="text-forest-600 dark:text-sand-400">({trail.ratingCount})</span>
            </span>
          )}
        </div>
        <h1 className="mt-3 text-4xl font-semibold sm:text-5xl">{trail.name}</h1>
        <p className="mt-2 flex items-center gap-1 text-forest-700 dark:text-sand-300">
          <MapPin className="h-4 w-4" aria-hidden="true" /> {trail.region}, {trail.state}
        </p>
        <div className="mt-6">
          <TrailActions trail={trail} />
        </div>
      </header>

      <dl className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <Stat icon={Route} label="Distance (round trip)" value={formatKm(trail.distanceKm)} />
        <Stat icon={TrendingUp} label="Elevation gain" value={formatMeters(trail.elevationGainM)} />
        <Stat icon={Mountain} label="Peak" value={formatMeters(trail.peakElevationM)} />
        <Stat
          icon={Clock}
          label="Typical time"
          value={
            trail.days
              ? `${formatDuration(trail)} (${formatHours(trail.durationHours)} walking)`
              : formatDuration(trail)
          }
        />
        <Stat icon={CalendarDays} label="Best season" value={trail.bestSeason.join(', ')} />
      </dl>
      {trail.dataQuality === 'approximate' && (
        <p className="mt-3 flex items-start gap-1.5 text-xs text-forest-600 dark:text-sand-400">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          Figures are approximate, based on commonly published trek descriptions. Routes and
          conditions change; check locally before you go.
        </p>
      )}

      <div className="mt-10 grid gap-8 lg:grid-cols-5">
        <section className="lg:col-span-3" aria-labelledby="about-heading">
          <h2 id="about-heading" className="text-2xl font-semibold">
            About this trail
          </h2>
          <p className="mt-3 leading-relaxed text-forest-800 dark:text-sand-200">
            {trail.description}
          </p>
          <h3 className="mt-6 font-sans text-sm font-semibold uppercase tracking-wider text-forest-600 dark:text-sand-400">
            Highlights
          </h3>
          <ul className="mt-3 space-y-2">
            {trail.highlights.map((h) => (
              <li key={h} className="flex items-start gap-2">
                <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-ember-500" aria-hidden="true" />
                <span>{h}</span>
              </li>
            ))}
          </ul>
        </section>
        <section className="lg:col-span-2" aria-label="Map">
          <Suspense fallback={<Skeleton className="h-80" />}>
            <TrailMap trails={[trail]} height="h-80" />
          </Suspense>
          <p className="mt-2 text-xs text-forest-600 dark:text-sand-400">
            Pin marks the summit: {trail.location.lat.toFixed(4)}, {trail.location.lng.toFixed(4)}
          </p>
        </section>
      </div>

      <section className="mt-12" aria-labelledby="forecast-heading">
        <h2 id="forecast-heading" className="text-2xl font-semibold">
          Is it a good day to go?
        </h2>
        <p className="mt-1 text-sm text-forest-700 dark:text-sand-300">
          7-day forecast at the summit, scored for hiking.
        </p>
        <div className="mt-4">
          <ForecastPanel
            slug={trail.slug}
            location={trail.location}
            peakElevationM={trail.peakElevationM}
          />
        </div>
      </section>

      <div className="mt-12">
        <ReviewList slug={trail.slug}>
          <ReviewForm slug={trail.slug} />
        </ReviewList>
      </div>
    </article>
  );
}
