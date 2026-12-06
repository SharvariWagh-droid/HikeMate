import { z } from 'zod';
import { DIFFICULTIES, SEASONS } from '../models/Trail.js';

// "Easy,Hard" -> ['Easy', 'Hard'], each checked against the allowed values.
const csvOf = (values) =>
  z
    .string()
    .transform((s) =>
      s
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean),
    )
    .pipe(z.array(z.enum(values)));

export const SORTS = {
  name: { name: 1 },
  distance: { distanceKm: 1, name: 1 },
  '-distance': { distanceKm: -1, name: 1 },
  elevation: { peakElevationM: -1, name: 1 },
  rating: { ratingAvg: -1, ratingCount: -1, name: 1 },
};

export const listTrailsQuery = z
  .object({
    q: z.string().trim().max(60).optional(),
    difficulty: csvOf(DIFFICULTIES).optional(),
    region: z.string().trim().max(60).optional(),
    season: z.enum(SEASONS).optional(),
    minKm: z.coerce.number().min(0).max(200).optional(),
    maxKm: z.coerce.number().min(0).max(200).optional(),
    sort: z.enum(Object.keys(SORTS)).default('name'),
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(50).default(12),
  })
  .refine((q) => q.minKm === undefined || q.maxKm === undefined || q.minKm <= q.maxKm, {
    message: 'minKm must not be greater than maxKm',
    path: ['minKm'],
  });

// A trail can be addressed by its Mongo id or its slug, e.g. /trails/kalsubai.
export const trailParams = z.object({
  idOrSlug: z
    .string()
    .trim()
    .max(80)
    .regex(/^[a-z0-9-]+$/i, 'Must be a trail id or slug'),
});
