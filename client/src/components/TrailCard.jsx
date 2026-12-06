import { Link } from 'react-router-dom';
import { Clock, MapPin, Mountain, Star, TrendingUp } from 'lucide-react';
import Badge from './ui/Badge.jsx';
import { difficultyTone } from './ui/difficulty.js';
import TrailPhoto from './TrailPhoto.jsx';
import { formatHours, formatKm, formatMeters } from '../lib/format.js';

// Ridge colour per difficulty, for the fallback art.
const ridgeColour = {
  Easy: 'fill-forest-300 dark:fill-forest-600',
  Moderate: 'fill-sand-400 dark:fill-sand-700',
  Hard: 'fill-ember-400 dark:fill-ember-700',
};

// Drawn ridge, used only if a trail has no photo.
function RidgeArt({ difficulty }) {
  return (
    <svg
      viewBox="0 0 400 112"
      preserveAspectRatio="none"
      className="absolute inset-0 h-full w-full"
      aria-hidden="true"
    >
      <path
        d="M0 112 L70 58 L120 84 L190 26 L250 70 L300 46 L400 92 L400 112 Z"
        className={ridgeColour[difficulty]}
      />
      <path
        d="M0 112 L90 80 L160 98 L240 64 L330 94 L400 78 L400 112 Z"
        className="fill-forest-700/80 dark:fill-forest-950/80"
      />
    </svg>
  );
}

export default function TrailCard({ trail }) {
  return (
    <Link
      to={`/trails/${trail.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-sand-200 bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-lift dark:border-forest-800 dark:bg-forest-900"
    >
      <div className="relative h-44 overflow-hidden bg-gradient-to-b from-sand-100 to-sand-200 dark:from-forest-800 dark:to-forest-900">
        {trail.photo?.src ? (
          <>
            {/* The trail name follows as a heading, so the image itself is decorative here. */}
            <TrailPhoto
              photo={trail.photo}
              alt=""
              sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
              className="h-full w-full transition duration-500 group-hover:scale-105"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/0 to-black/10"
              aria-hidden="true"
            />
          </>
        ) : (
          <RidgeArt difficulty={trail.difficulty} />
        )}
        <div className="absolute left-3 top-3">
          <Badge tone={difficultyTone[trail.difficulty]}>{trail.difficulty}</Badge>
        </div>
        <div className="absolute bottom-2 right-3 flex items-center gap-1 text-xs font-semibold text-sand-50">
          <Mountain className="h-3.5 w-3.5" aria-hidden="true" />
          {formatMeters(trail.peakElevationM)}
        </div>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="text-lg font-semibold leading-snug group-hover:text-forest-700 dark:group-hover:text-forest-300">
          {trail.name}
        </h3>
        <p className="mt-0.5 flex items-center gap-1 text-sm text-forest-600 dark:text-sand-300">
          <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
          {trail.region}, {trail.state}
        </p>

        <dl className="mt-4 grid grid-cols-3 gap-2 text-sm">
          <div>
            <dt className="text-xs text-forest-600 dark:text-sand-400">Distance</dt>
            <dd className="font-semibold">{formatKm(trail.distanceKm)}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-xs text-forest-600 dark:text-sand-400">
              <TrendingUp className="h-3 w-3" aria-hidden="true" /> Gain
            </dt>
            <dd className="font-semibold">{formatMeters(trail.elevationGainM)}</dd>
          </div>
          <div>
            <dt className="flex items-center gap-1 text-xs text-forest-600 dark:text-sand-400">
              <Clock className="h-3 w-3" aria-hidden="true" /> Time
            </dt>
            <dd className="font-semibold">{formatHours(trail.durationHours)}</dd>
          </div>
        </dl>

        <div className="mt-auto flex items-center justify-between pt-4 text-sm">
          <span className="text-forest-600 dark:text-sand-300">{trail.bestSeason.join(' · ')}</span>
          {trail.ratingCount > 0 ? (
            <span
              className="flex items-center gap-1 font-semibold"
              aria-label={`Rated ${trail.ratingAvg} out of 5`}
            >
              <Star className="h-4 w-4 fill-ember-500 text-ember-500" aria-hidden="true" />
              {trail.ratingAvg.toFixed(1)}
              <span className="font-normal text-forest-600 dark:text-sand-400">
                ({trail.ratingCount})
              </span>
            </span>
          ) : (
            <span className="text-xs text-forest-600 dark:text-sand-400">No reviews yet</span>
          )}
        </div>
      </div>
    </Link>
  );
}

export function TrailCardSkeleton() {
  return (
    <div
      className="overflow-hidden rounded-2xl border border-sand-200 bg-white dark:border-forest-800 dark:bg-forest-900"
      aria-hidden="true"
    >
      <div className="h-44 animate-pulse bg-sand-200/70 dark:bg-forest-800" />
      <div className="space-y-3 p-4">
        <div className="h-5 w-2/3 animate-pulse rounded bg-sand-200/70 dark:bg-forest-800" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-sand-200/70 dark:bg-forest-800" />
        <div className="h-10 animate-pulse rounded bg-sand-200/70 dark:bg-forest-800" />
      </div>
    </div>
  );
}
