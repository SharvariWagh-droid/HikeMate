import { Link } from 'react-router-dom';
import { Award, Flame, Lock } from 'lucide-react';
import Card from '../ui/Card.jsx';
import { formatKm, formatMeters, formatMinutes } from '../../lib/format.js';

const RECORDS = [
  { key: 'longestHike', label: 'Longest hike', format: formatKm },
  { key: 'biggestClimb', label: 'Biggest climb', format: formatMeters },
  { key: 'longestTime', label: 'Longest time out', format: formatMinutes },
];

export function RecordsCard({ stats }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2">
        <Flame className="h-5 w-5 text-ember-500" aria-hidden="true" />
        <h3 className="text-lg font-semibold">Streak and records</h3>
      </div>
      <p className="mt-4">
        <span className="font-display text-3xl font-semibold">{stats.currentStreakMonths}</span>
        <span className="text-forest-600 dark:text-sand-400">
          {' '}
          {stats.currentStreakMonths === 1 ? 'month' : 'months'} in a row with a hike
        </span>
      </p>
      <dl className="mt-4 space-y-2 text-sm">
        {RECORDS.map(({ key, label, format }) => {
          const record = stats.records[key];
          return (
            <div key={key} className="flex justify-between gap-3">
              <dt className="text-forest-700 dark:text-sand-300">{label}</dt>
              <dd className="truncate text-right">
                {record ? (
                  <>
                    <span className="font-semibold">{format(record.value)}</span>{' '}
                    <Link
                      to={`/trails/${record.trailSlug}`}
                      className="text-forest-600 underline dark:text-sand-400"
                    >
                      {record.trailName}
                    </Link>
                  </>
                ) : (
                  '–'
                )}
              </dd>
            </div>
          );
        })}
      </dl>
    </Card>
  );
}

export function BadgesCard({ badges }) {
  const earned = badges.filter((b) => b.earned).length;
  return (
    <Card className="p-5">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-lg font-semibold">Badges</h3>
        <span className="text-sm text-forest-600 dark:text-sand-400">
          {earned} of {badges.length} earned
        </span>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {badges.map((badge) => (
          <li
            key={badge.id}
            className={`flex items-start gap-3 rounded-xl border p-3 ${
              badge.earned
                ? 'border-ember-100 bg-ember-50 dark:border-ember-700/60 dark:bg-forest-800/60'
                : 'border-sand-200 opacity-70 dark:border-forest-800'
            }`}
          >
            {badge.earned ? (
              <Award
                className="mt-0.5 h-5 w-5 shrink-0 text-ember-700 dark:text-ember-400"
                aria-hidden="true"
              />
            ) : (
              <Lock className="mt-0.5 h-5 w-5 shrink-0 text-forest-400" aria-hidden="true" />
            )}
            <div>
              <p className="font-semibold">
                {badge.name}
                <span className="sr-only">{badge.earned ? ' (earned)' : ' (not earned yet)'}</span>
              </p>
              <p className="text-sm text-forest-700 dark:text-sand-300">{badge.description}</p>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
