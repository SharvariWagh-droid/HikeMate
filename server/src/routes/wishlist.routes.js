import { Router } from 'express';
import { z } from 'zod';
import * as wishlist from '../controllers/wishlist.controller.js';
import { requireAuth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { objectId } from '../validators/common.js';

const router = Router();
router.use(requireAuth);

router.get('/', wishlist.list);
router.post('/', validate({ body: z.strictObject({ trailId: objectId }) }), wishlist.add);
router.delete('/:trailId', validate({ params: z.object({ trailId: objectId }) }), wishlist.remove);

export default router;
