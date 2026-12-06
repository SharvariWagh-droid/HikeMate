import { env } from './config/env.js';
import { connectDb, disconnectDb } from './config/db.js';
import { createApp } from './app.js';
import { logger } from './utils/logger.js';
import { seedTrails } from './services/seed.service.js';

async function start() {
  const { usingMemory } = await connectDb(env.MONGODB_URI);
  // An in-memory database starts empty, so fill it with the trail dataset on every start.
  if (usingMemory) {
    const result = await seedTrails();
    logger.info(`Seeded ${result.total} trails into the in-memory database`);
  }
  const app = createApp();
  const server = app.listen(env.PORT, () => {
    logger.info(`HikeMate API listening on http://localhost:${env.PORT}`);
  });

  // Close connections cleanly when the platform stops the process.
  const shutdown = async (signal) => {
    logger.info(`${signal} received, shutting down`);
    server.close();
    await disconnectDb();
    process.exit(0);
  };
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
}

start().catch((err) => {
  logger.fatal({ err }, 'Failed to start server');
  process.exit(1);
});
