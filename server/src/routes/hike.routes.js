import { Router } from 'express';
import * as hikes from '../controllers/hike.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { idParams } from '../validators/common.js';
import { createHikeBody, updateHikeBody } from '../validators/hike.validators.js';

const router = Router();
router.use(requireAuth);

router.get('/', hikes.list);
router.get('/stats', hikes.stats);
router.post('/', validate({ body: createHikeBody }), hikes.create);
router.patch('/:id', validate({ params: idParams, body: updateHikeBody }), hikes.update);
router.delete('/:id', validate({ params: idParams }), hikes.remove);

export default router;
