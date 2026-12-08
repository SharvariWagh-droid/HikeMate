import {
  CloudOff,
  Droplets,
  Mountain,
  Sunrise,
  Sunset,
  Thermometer,
  Trophy,
  Wind,
} from 'lucide-react';
import Card from './ui/Card.jsx';
import Skeleton from './ui/Skeleton.jsx';
import Button from './ui/Button.jsx';
import HikeabilityBadge from './HikeabilityBadge.jsx';
import { formatDate, formatMeters } from '../lib/format.js';
import { useTrailWeather } from '../hooks/useTrailExtras.js';

// Forecast dates are plain calendar days ("2026-12-08") in the trail's own timezone.
const dayName = (date, options) => formatDate(`${date}T00:00:00Z`, options);
// Sunrise/sunset come as local trail time "2026-12-08T06:55"; we show the HH:MM part.
const clock = (isoLocal) => isoLocal.slice(11, 16);

export default function ForecastPanel({ slug, location, peakElevationM }) {
  const { data, isPending, isError, refetch, isFetching } = useTrailWeather(slug, location);

  if (isPending) {
    return (
      <Card className="p-5" aria-busy="true">
        <Skeleton className="h-6 w-48" />
        <Skeleton className="mt-4 h-20" />
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
          {Array.from({ length: 7 }, (_, i) => (
            <Skeleton key={i} className="h-36" />
          ))}
        </div>
      </Card>
    );
  }

  // Open-Meteo being down must not break the page: the rest of the trail info still shows.
  if (isError) {
    return (
      <Card className="flex flex-col items-center p-8 text-center" role="alert">
        <CloudOff className="h-10 w-10 text-forest-400" aria-hidden="true" />
        <h3 className="mt-3 text-lg font-semibold">The forecast is unavailable right now</h3>
        <p className="mt-1 max-w-md text-sm text-forest-700 dark:text-sand-300">
          Our weather provider is not responding. Everything else on this page still works; please
          check again in a few minutes.
        </p>
        <Button
          variant="secondary"
          size="sm"
          className="mt-4"
          loading={isFetching}
          onClick={() => refetch()}
        >
          Try again
        </Button>
      </Card>
    );
  }

  const today = data.days[0];
  const best = data.days.find((d) => d.date === data.bestDay);

  return (
    <Card className="p-5">
      <div
        className={`flex flex-wrap items-center gap-4 rounded-xl p-4 ${
          best ? 'bg-forest-50 dark:bg-forest-800/60' : 'bg-amber-50 dark:bg-amber-900/20'
        }`}
      >
        <Trophy
          className={`h-8 w-8 ${best ? 'text-forest-600' : 'text-amber-600'}`}
          aria-hidden="true"
        />
        <div className="flex-1">
          {best ? (
            <>
              <p className="text-sm font-medium text-forest-700 dark:text-sand-300">
                Best day to go
              </p>
              <p className="font-display text-xl font-semibold">
                {dayName(best.date, { weekday: 'long', day: 'numeric', month: 'short' })}
              </p>
            </>
          ) : (
            <>
              <p className="font-display text-lg font-semibold">No good hiking day this week</p>
              <p className="text-sm text-forest-700 dark:text-sand-300">
                Every day scores below “Fair”. Consider another trail or week.
              </p>
            </>
          )}
        </div>
        {best && <HikeabilityBadge score={best.score} label={best.label} />}
      </div>

      <dl className="mt-4 flex flex-wrap gap-x-6 gap-y-2 text-sm">
        <div className="flex items-center gap-1.5">
          <Sunrise className="h-4 w-4 text-ember-500" aria-hidden="true" />
          <dt>Sunrise today</dt>
          <dd className="font-semibold">{clock(today.sunrise)}</dd>
        </div>
        <div className="flex items-center gap-1.5">
          <Sunset className="h-4 w-4 text-ember-700 dark:text-ember-400" aria-hidden="true" />
          <dt>Sunset today</dt>
          <dd className="font-semibold">{clock(today.sunset)}</dd>
        </div>
        {data.elevationM !== null && (
          <div className="flex items-center gap-1.5">
            <Mountain className="h-4 w-4 text-forest-600" aria-hidden="true" />
            <dt>Live terrain elevation</dt>
            <dd className="font-semibold">
              {formatMeters(data.elevationM)}
              <span className="font-normal text-forest-600 dark:text-sand-400">
                {' '}
                (listed peak {formatMeters(peakElevationM)})
              </span>
            </dd>
          </div>
        )}
      </dl>

      <h3 className="sr-only">7-day forecast</h3>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
        {data.days.map((day) => (
          <li
            key={day.date}
            className={`flex flex-col rounded-xl border p-3 text-sm ${
              day.date === data.bestDay
                ? 'border-forest-400 bg-forest-50/60 dark:border-forest-500 dark:bg-forest-800/40'
                : 'border-sand-200 dark:border-forest-800'
            }`}
          >
            <p className="font-semibold">
              {dayName(day.date, { weekday: 'short', day: 'numeric' })}
            </p>
            <p className="text-xs text-forest-600 dark:text-sand-400">{day.summary}</p>
            <div className="mt-2">
              <HikeabilityBadge score={day.score} label={day.label} />
            </div>
            <dl className="mt-3 space-y-1 text-xs text-forest-700 dark:text-sand-300">
              <div className="flex items-center gap-1">
                <Thermometer className="h-3.5 w-3.5" aria-hidden="true" />
                <dt className="sr-only">Temperature</dt>
                <dd>
                  {Math.round(day.tempMinC)}° / {Math.round(day.tempMaxC)}°C
                </dd>
              </div>
              <div className="flex items-center gap-1">
                <Droplets className="h-3.5 w-3.5" aria-hidden="true" />
                <dt className="sr-only">Chance of rain</dt>
                <dd>{day.precipProbability}% rain</dd>
              </div>
              <div className="flex items-center gap-1">
                <Wind className="h-3.5 w-3.5" aria-hidden="true" />
                <dt className="sr-only">Wind gusts</dt>
                <dd>{Math.round(day.gustMaxKmh)} km/h gusts</dd>
              </div>
            </dl>
            {day.reasons.length > 0 && (
              <ul className="mt-2 space-y-0.5 text-xs text-ember-700 dark:text-ember-400">
                {day.reasons.map((r) => (
                  <li key={r}>• {r}</li>
                ))}
              </ul>
            )}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-forest-600 dark:text-sand-400">
        Forecast by Open-Meteo, refreshed every 10 minutes. The hike-ability score is a simple guide
        (rain, wind, heat, cold and storms), not a safety guarantee.
      </p>
    </Card>
  );
}
