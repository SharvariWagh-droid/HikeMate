import mongoose from 'mongoose';
import { Review } from '../models/Review.js';
import { Trail } from '../models/Trail.js';
import { AppError } from '../utils/AppError.js';

// Recomputes a trail's average rating from its reviews after every change, so the
// denormalised ratingAvg / ratingCount on the trail can never drift.
export async function refreshTrailRating(trailId) {
  const [result] = await Review.aggregate([
    { $match: { trail: new mongoose.Types.ObjectId(String(trailId)) } },
    { $group: { _id: null, avg: { $avg: '$rating' }, count: { $sum: 1 } } },
  ]);
  await Trail.updateOne(
    { _id: trailId },
    {
      ratingAvg: result ? Math.round(result.avg * 10) / 10 : 0,
      ratingCount: result ? result.count : 0,
    },
  );
}

// Public list. The reviewer's uid is never sent; a signed-in viewer sees `isMine` instead.
export async function listReviews(trailId, viewerUid) {
  const reviews = await Review.find({ trail: trailId }).sort({ createdAt: -1 }).limit(100).lean();
  return reviews.map(({ uid, ...review }) => ({
    ...review,
    isMine: Boolean(viewerUid) && uid === viewerUid,
  }));
}

function toPublic(review) {
  const { uid, ...rest } = review.toObject();
  return { ...rest, isMine: true };
}

export async function createReview(user, trailId, { rating, comment }) {
  if (await Review.exists({ uid: user.uid, trail: trailId })) {
    throw AppError.conflict('You have already reviewed this trail. Edit your review instead.');
  }
  // The unique index still protects us if two requests arrive at the same moment.
  const review = await Review.create({
    uid: user.uid,
    userName: user.name,
    trail: trailId,
    rating,
    comment,
  });
  await refreshTrailRating(trailId);
  return toPublic(review);
}

export async function updateReview(user, trailId, fields) {
  const review = await Review.findOneAndUpdate(
    { uid: user.uid, trail: trailId },
    { ...fields, userName: user.name },
    { returnDocument: 'after', runValidators: true },
  );
  if (!review) throw AppError.notFound('You have not reviewed this trail yet');
  await refreshTrailRating(trailId);
  return toPublic(review);
}

export async function deleteReview(uid, trailId) {
  const result = await Review.deleteOne({ uid, trail: trailId });
  if (result.deletedCount === 0) throw AppError.notFound('You have not reviewed this trail yet');
  await refreshTrailRating(trailId);
}
