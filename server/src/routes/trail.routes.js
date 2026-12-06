import { Router } from 'express';
import * as trails from '../controllers/trail.controller.js';
import { validate } from '../middleware/validate.js';
import { listTrailsQuery, trailParams } from '../validators/trail.validators.js';

const router = Router();

// Express 5 passes errors from async handlers to the error handler automatically.
router.get('/', validate({ query: listTrailsQuery }), trails.list);
router.get('/regions', trails.regions);
router.get('/:idOrSlug', validate({ params: trailParams }), trails.getOne);
router.get('/:idOrSlug/weather', validate({ params: trailParams }), trails.weather);

export default router;
