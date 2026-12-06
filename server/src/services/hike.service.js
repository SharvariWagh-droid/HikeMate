import { Hike } from '../models/Hike.js';
import { Trail } from '../models/Trail.js';
import { AppError } from '../utils/AppError.js';
import { computeStats } from './stats.js';

// Trail fields the history list and the stats need.
const TRAIL_FIELDS = 'slug name region difficulty distanceKm elevationGainM peakElevationM';

// Every query includes the uid, so a user can only ever see or change their own hikes.
export function listHikes(uid) {
  return Hike.find({ uid }).sort({ completedOn: -1 }).populate('trail', TRAIL_FIELDS).lean();
}

export async function createHike(uid, { trailId, ...fields }) {
  if (!(await Trail.exists({ _id: trailId }))) throw AppError.notFound('Trail not found');
  const hike = await Hike.create({ uid, trail: trailId, ...fields });
  return hike.populate('trail', TRAIL_FIELDS);
}

export async function updateHike(uid, id, fields) {
  // Fields sent as null are removed from the document; the rest are set.
  const $set = {};
  const $unset = {};
  for (const [key, value] of Object.entries(fields)) {
    if (value === null) $unset[key] = '';
    else $set[key] = value;
  }
  const hike = await Hike.findOneAndUpdate(
    { _id: id, uid },
    { $set, $unset },
    {
      returnDocument: 'after',
      runValidators: true,
    },
  ).populate('trail', TRAIL_FIELDS);
  // Someone else's hike looks exactly like a missing one: we do not reveal that it exists.
  if (!hike) throw AppError.notFound('Hike not found');
  return hike;
}

export async function deleteHike(uid, id) {
  const result = await Hike.deleteOne({ _id: id, uid });
  if (result.deletedCount === 0) throw AppError.notFound('Hike not found');
}

export async function getStats(uid) {
  return computeStats(await listHikes(uid));
}
