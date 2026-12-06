import { Link } from 'react-router-dom';
import { Mountain, MountainSnow, Route, TrendingUp } from 'lucide-react';
import Card from '../ui/Card.jsx';
import { formatKm, formatMeters } from '../../lib/format.js';

function Tile({ icon: Icon, label, value, detail }) {
  return (
    <Card className="p-5">
      <div className="flex items-center gap-2 text-sm text-forest-700 dark:text-sand-300">
        <Icon className="h-4 w-4 text-ember-500" aria-hidden="true" />
        {label}
      </div>
      <p className="mt-2 font-display text-3xl font-semibold">{value}</p>
      {detail && (
        <p className="mt-1 truncate text-sm text-forest-600 dark:text-sand-400">{detail}</p>
      )}
    </Card>
  );
}

export default function StatTiles({ stats }) {
  const { highestPeak } = stats;
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      <Tile
        icon={Route}
        label="Hikes completed"
        value={stats.totalHikes}
        detail={`${stats.uniqueTrails} different ${stats.uniqueTrails === 1 ? 'trail' : 'trails'}`}
      />
      <Tile
        icon={TrendingUp}
        label="Distance"
        value={formatKm(stats.totalDistanceKm)}
        detail="All hikes combined"
      />
      <Tile
        icon={Mountain}
        label="Total climb"
        value={formatMeters(stats.totalElevationGainM)}
        detail="Elevation gain"
      />
      <Tile
        icon={MountainSnow}
        label="Highest peak"
        value={highestPeak ? formatMeters(highestPeak.peakElevationM) : '–'}
        detail={
          highestPeak && (
            <Link to={`/trails/${highestPeak.slug}`} className="underline">
              {highestPeak.name}
            </Link>
          )
        }
      />
    </div>
  );
}
