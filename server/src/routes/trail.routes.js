import { Router } from 'express';
import * as trails from '../controllers/trail.controller.js';
import * as reviews from '../controllers/review.controller.js';
import { optionalAuth, requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { listTrailsQuery, trailParams } from '../validators/trail.validators.js';
import { createReviewBody, updateReviewBody } from '../validators/review.validators.js';

const router = Router();

// Express 5 passes errors from async handlers to the error handler automatically.
router.get('/', validate({ query: listTrailsQuery }), trails.list);
router.get('/regions', trails.regions);
router.get('/:idOrSlug', validate({ params: trailParams }), trails.getOne);
router.get('/:idOrSlug/weather', validate({ params: trailParams }), trails.weather);

// Reviews: reading is public, writing needs a signed-in user (one review per trail).
router.get('/:idOrSlug/reviews', optionalAuth, validate({ params: trailParams }), reviews.list);
router.post(
  '/:idOrSlug/reviews',
  requireAuth,
  validate({ params: trailParams, body: createReviewBody }),
  reviews.create,
);
router.patch(
  '/:idOrSlug/reviews',
  requireAuth,
  validate({ params: trailParams, body: updateReviewBody }),
  reviews.update,
);
router.delete('/:idOrSlug/reviews', requireAuth, validate({ params: trailParams }), reviews.remove);

export default router;
