import pino from 'pino';
import { env } from '../config/env.js';

// Pretty logs in development, JSON logs in production (better for log platforms), silent in tests.
export const logger = pino({
  level: env.isTest ? 'silent' : env.LOG_LEVEL,
  transport: env.NODE_ENV === 'development' ? { target: 'pino-pretty' } : undefined,
});
