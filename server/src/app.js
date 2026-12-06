import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { pinoHttp } from 'pino-http';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';
import healthRoutes from './routes/health.routes.js';
import trailRoutes from './routes/trail.routes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

// Builds the Express app without starting it, so tests can use it with supertest.
export function createApp() {
  const app = express();

  // Render/Railway sit behind a proxy; this lets rate limiting see the real client IP.
  app.set('trust proxy', 1);

  app.use(helmet());
  app.use(cors({ origin: env.clientOrigins }));
  app.use(express.json({ limit: '20kb' }));
  app.use(pinoHttp({ logger, autoLogging: !env.isTest }));

  app.use('/api/health', healthRoutes);

  app.use(
    '/api/v1',
    rateLimit({
      windowMs: 15 * 60 * 1000,
      limit: 300,
      standardHeaders: 'draft-7',
      legacyHeaders: false,
      skip: () => env.isTest,
      message: { error: { code: 'RATE_LIMITED', message: 'Too many requests, slow down' } },
    }),
  );
  app.use('/api/v1/trails', trailRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
