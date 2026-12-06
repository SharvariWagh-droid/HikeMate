import { Router } from 'express';
import * as me from '../controllers/me.controller.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.delete('/data', requireAuth, me.deleteData);

export default router;
