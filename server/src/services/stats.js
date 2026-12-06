// Progress numbers for the dashboard, computed from a user's hikes (each with its trail).
// Pure function: no database access, so it is easy to test with plain objects.
// Months are calculated in UTC because hike dates are stored as midnight UTC.

const monthKey = (date) => new Date(date).toISOString().slice(0, 7); // "2026-03"

function previousMonth(key) {
  const [y, m] = key.split('-').map(Number);
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`;
}

// Consecutive calendar months with at least one hike, counting back from this month.
// A streak survives until the current month ends, so a hike last month still counts.
function monthStreak(monthsWithHikes, now) {
  let cursor = monthKey(now);
  if (!monthsWithHikes.has(cursor)) cursor = previousMonth(cursor);
  let streak = 0;
  while (monthsWithHikes.has(cursor)) {
    streak++;
    cursor = previousMonth(cursor);
  }
  return streak;
}

function lastTwelveMonths(now) {
  const keys = [monthKey(now)];
  while (keys.length < 12) keys.unshift(previousMonth(keys[0]));
  return keys;
}

const round1 = (n) => Math.round(n * 10) / 10;

function recordOf(hikes, value) {
  let best = null;
  for (const hike of hikes) {
    if (value(hike) != null && (!best || value(hike) > value(best))) best = hike;
  }
  return (
    best && {
      value: value(best),
      trailName: best.trail.name,
      trailSlug: best.trail.slug,
      completedOn: best.completedOn,
    }
  );
}

export const BADGES = [
  {
    id: 'first-steps',
    name: 'First Steps',
    description: 'Log your first hike',
    test: (s) => s.totalHikes >= 1,
  },
  {
    id: 'regular',
    name: 'Trail Regular',
    description: 'Log 10 hikes',
    test: (s) => s.totalHikes >= 10,
  },
  {
    id: 'century',
    name: 'Century',
    description: 'Hike 100 km in total',
    test: (s) => s.totalDistanceKm >= 100,
  },
  {
    id: 'sky-walker',
    name: 'Sky Walker',
    description: 'Reach a summit above 1,500 m',
    test: (s) => (s.highestPeak?.peakElevationM ?? 0) >= 1500,
  },
  {
    id: 'everest',
    name: 'Everest Club',
    description: 'Climb 8,849 m in total, the height of Everest',
    test: (s) => s.totalElevationGainM >= 8849,
  },
  {
    id: 'all-rounder',
    name: 'All-Rounder',
    description: 'Complete an Easy, a Moderate and a Hard trail',
    test: (s) => Object.values(s.difficultySplit).every((n) => n > 0),
  },
  {
    id: 'monsoon',
    name: 'Monsoon Hiker',
    description: 'Hike between June and September',
    test: (_s, hikes) =>
      hikes.some((h) => [5, 6, 7, 8].includes(new Date(h.completedOn).getUTCMonth())),
  },
];

export function computeStats(hikes, now = new Date()) {
  // A hike whose trail was removed from the dataset has no trail data; skip it in totals.
  const valid = hikes.filter((h) => h.trail);
  const thisYear = now.getUTCFullYear();

  const difficultySplit = { Easy: 0, Moderate: 0, Hard: 0 };
  let totalDistanceKm = 0;
  let totalElevationGainM = 0;
  let highestPeak = null;
  for (const h of valid) {
    difficultySplit[h.trail.difficulty]++;
    totalDistanceKm += h.trail.distanceKm;
    totalElevationGainM += h.trail.elevationGainM;
    if (!highestPeak || h.trail.peakElevationM > highestPeak.peakElevationM) {
      highestPeak = {
        name: h.trail.name,
        slug: h.trail.slug,
        peakElevationM: h.trail.peakElevationM,
      };
    }
  }

  const perMonthCounts = new Map();
  for (const h of valid) {
    const key = monthKey(h.completedOn);
    const entry = perMonthCounts.get(key) ?? { count: 0, distanceKm: 0 };
    entry.count++;
    entry.distanceKm += h.trail.distanceKm;
    perMonthCounts.set(key, entry);
  }

  const stats = {
    totalHikes: valid.length,
    uniqueTrails: new Set(valid.map((h) => String(h.trail._id))).size,
    hikesThisYear: valid.filter((h) => new Date(h.completedOn).getUTCFullYear() === thisYear)
      .length,
    totalDistanceKm: round1(totalDistanceKm),
    totalElevationGainM: Math.round(totalElevationGainM),
    highestPeak,
    difficultySplit,
    perMonth: lastTwelveMonths(now).map((month) => ({
      month,
      count: perMonthCounts.get(month)?.count ?? 0,
      distanceKm: round1(perMonthCounts.get(month)?.distanceKm ?? 0),
    })),
    currentStreakMonths: monthStreak(new Set(perMonthCounts.keys()), now),
    records: {
      longestHike: recordOf(valid, (h) => h.trail.distanceKm),
      biggestClimb: recordOf(valid, (h) => h.trail.elevationGainM),
      longestTime: recordOf(valid, (h) => h.durationMin),
    },
  };

  stats.badges = BADGES.map(({ id, name, description, test }) => ({
    id,
    name,
    description,
    earned: test(stats, valid),
  }));
  return stats;
}
