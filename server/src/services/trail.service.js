import mongoose from 'mongoose';
import { Trail } from '../models/Trail.js';
import { SORTS } from '../validators/trail.validators.js';
import { AppError } from '../utils/AppError.js';

// User text goes into a regex, so special characters must be escaped first.
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export async function listTrails({
  q,
  difficulty,
  region,
  season,
  minKm,
  maxKm,
  sort,
  page,
  limit,
}) {
  const filter = {};
  if (q) {
    const pattern = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ name: pattern }, { region: pattern }, { state: pattern }];
  }
  if (difficulty?.length) filter.difficulty = { $in: difficulty };
  if (region) filter.region = region;
  if (season) filter.bestSeason = season;
  if (minKm !== undefined || maxKm !== undefined) {
    filter.distanceKm = {};
    if (minKm !== undefined) filter.distanceKm.$gte = minKm;
    if (maxKm !== undefined) filter.distanceKm.$lte = maxKm;
  }

  const [data, total] = await Promise.all([
    Trail.find(filter)
      .sort(SORTS[sort])
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    Trail.countDocuments(filter),
  ]);

  return { data, pagination: { page, limit, total, totalPages: Math.ceil(total / limit) } };
}

export async function getTrail(idOrSlug) {
  const filter = mongoose.isValidObjectId(idOrSlug)
    ? { _id: idOrSlug }
    : { slug: idOrSlug.toLowerCase() };
  const trail = await Trail.findOne(filter).lean();
  if (!trail) throw AppError.notFound('Trail not found');
  return trail;
}

export async function listRegions() {
  const regions = await Trail.distinct('region');
  return regions.sort();
}
