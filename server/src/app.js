import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { pinoHttp } from 'pino-http';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { logger } from './utils/logger.js';
import { openApiSpec } from './docs/openapi.js';
import healthRoutes from './routes/health.routes.js';
import trailRoutes from './routes/trail.routes.js';
import hikeRoutes from './routes/hike.routes.js';
import wishlistRoutes from './routes/wishlist.routes.js';
import meRoutes from './routes/me.routes.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

function limiter(limit, skipMethod) {
  return rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    skip: (req) => env.isTest || (skipMethod && skipMethod(req.method)),
    message: { error: { code: 'RATE_LIMITED', message: 'Too many requests, please slow down' } },
  });
}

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
  app.get('/api/docs/openapi.json', (_req, res) => res.json(openApiSpec));
  app.use(
    '/api/docs',
    swaggerUi.serve,
    swaggerUi.setup(openApiSpec, { customSiteTitle: 'HikeMate API docs' }),
  );

  // All API calls share a generous limit; writes (POST/PATCH/DELETE) get a stricter one.
  app.use('/api/v1', limiter(300));
  app.use(
    '/api/v1',
    limiter(60, (method) => ['GET', 'HEAD', 'OPTIONS'].includes(method)),
  );

  app.use('/api/v1/trails', trailRoutes);
  app.use('/api/v1/hikes', hikeRoutes);
  app.use('/api/v1/wishlist', wishlistRoutes);
  app.use('/api/v1/me', meRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
