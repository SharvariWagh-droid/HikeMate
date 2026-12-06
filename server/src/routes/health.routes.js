import { Router } from 'express';
import mongoose from 'mongoose';

const router = Router();

// Used by uptime monitors and the hosting platform's health check.
router.get('/', (_req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  res.status(dbConnected ? 200 : 503).json({
    status: dbConnected ? 'ok' : 'degraded',
    database: dbConnected ? 'connected' : 'disconnected',
    uptimeSeconds: Math.round(process.uptime()),
  });
});

export default router;
