// Checks every seed trail's summit coordinates against the Open-Meteo elevation API.
// A trail is flagged when the terrain elevation at its coordinates differs from its listed
// peak elevation by more than the tolerance; for flagged trails we also look for the highest
// point within about 1.5 km, which usually reveals where the real summit is.
// Usage: npm run check:elevation -w server
import { trails } from '../src/data/trails.js';
import { fetchElevations } from '../src/services/openMeteo.js';

const TOLERANCE_M = 150;
const GRID_STEPS = 3; // samples each side of the centre point (7 x 7 grid)
const GRID_STEP_DEG = 0.005; // about 500 m
// Open-Meteo's free tier limits requests per minute and counts each point, so we pace ourselves.
const PAUSE_MS = 8000;

// Places whose coordinates were confirmed with OpenStreetMap but where the ~90 m elevation
// model reads low (a small lake in a steep cirque, a meadow on a slope). Reported, not flagged.
const CONFIRMED = {
  roopkund: 'lake in a steep cirque; position matches OpenStreetMap and Wikipedia',
  kheerganga: 'hot-spring meadow on a slope; position matches OpenStreetMap',
};

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function chunk(items, size) {
  const out = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

async function elevationsFor(points) {
  const results = [];
  for (const part of chunk(points, 100)) {
    try {
      results.push(...(await fetchElevations(part)));
    } catch (err) {
      if (!err.message.includes('429')) throw err;
      console.log('     rate limited, waiting 60 s and retrying...');
      await wait(60_000);
      results.push(...(await fetchElevations(part)));
    }
  }
  return results;
}

async function highestNearby({ lat, lng }) {
  const grid = [];
  for (let i = -GRID_STEPS; i <= GRID_STEPS; i++) {
    for (let j = -GRID_STEPS; j <= GRID_STEPS; j++) {
      grid.push({
        lat: +(lat + i * GRID_STEP_DEG).toFixed(4),
        lng: +(lng + j * GRID_STEP_DEG).toFixed(4),
      });
    }
  }
  const elevations = await elevationsFor(grid);
  let best = 0;
  elevations.forEach((e, i) => {
    if (e > elevations[best]) best = i;
  });
  return { ...grid[best], elevation: elevations[best] };
}

const terrain = await elevationsFor(trails.map((t) => t.location));
let flagged = 0;

console.log(`Checking ${trails.length} trails (tolerance ±${TOLERANCE_M} m)\n`);
for (const [i, trail] of trails.entries()) {
  const diff = Math.round(terrain[i] - trail.peakElevationM);
  const confirmed = CONFIRMED[trail.slug];
  const ok = Math.abs(diff) <= TOLERANCE_M || Boolean(confirmed);
  const line = `${Math.abs(diff) <= TOLERANCE_M ? 'OK  ' : ok ? 'NOTE' : 'FLAG'} ${trail.slug.padEnd(26)} listed ${String(trail.peakElevationM).padStart(4)} m, terrain ${String(Math.round(terrain[i])).padStart(4)} m (${diff >= 0 ? '+' : ''}${diff})`;
  console.log(
    confirmed && Math.abs(diff) > TOLERANCE_M
      ? `${line}
     ${confirmed}`
      : line,
  );
  if (!ok) {
    flagged++;
    await wait(PAUSE_MS);
    const best = await highestNearby(trail.location);
    console.log(
      `     highest point within ~1.5 km: ${best.elevation} m at ${best.lat}, ${best.lng}`,
    );
  }
}

console.log(`\n${flagged} of ${trails.length} trails flagged.`);
process.exitCode = flagged > 0 ? 1 : 0;
