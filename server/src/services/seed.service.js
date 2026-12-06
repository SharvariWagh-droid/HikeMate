import { Trail } from '../models/Trail.js';
import { trails as trailDataset } from '../data/trails.js';

// Inserts new trails and updates existing ones, matched by slug, so running it twice
// changes nothing. Ratings are not touched: they come from real user reviews.
export async function seedTrails(trails = trailDataset) {
  const ops = trails.map((trail) => ({
    updateOne: {
      filter: { slug: trail.slug },
      update: { $set: { ...trail, dataQuality: 'approximate' } },
      upsert: true,
    },
  }));
  const result = await Trail.bulkWrite(ops);
  return { inserted: result.upsertedCount, existing: result.matchedCount, total: trails.length };
}
