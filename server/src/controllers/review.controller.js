import * as reviewService from '../services/review.service.js';
import { getTrail } from '../services/trail.service.js';

// Reviews are addressed by trail: each user has at most one review per trail.
async function trailIdFrom(req) {
  const trail = await getTrail(req.validated.params.idOrSlug);
  return trail._id;
}

export async function list(req, res) {
  const trail = await getTrail(req.validated.params.idOrSlug);
  const reviews = await reviewService.listReviews(trail._id, req.user?.uid);
  res.json({
    data: reviews,
    summary: { ratingAvg: trail.ratingAvg, ratingCount: trail.ratingCount },
  });
}

export async function create(req, res) {
  const review = await reviewService.createReview(
    req.user,
    await trailIdFrom(req),
    req.validated.body,
  );
  res.status(201).json({ data: review });
}

export async function update(req, res) {
  const review = await reviewService.updateReview(
    req.user,
    await trailIdFrom(req),
    req.validated.body,
  );
  res.json({ data: review });
}

export async function remove(req, res) {
  await reviewService.deleteReview(req.user.uid, await trailIdFrom(req));
  res.status(204).end();
}
