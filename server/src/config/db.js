import mongoose from 'mongoose';
import { logger } from '../utils/logger.js';

let memoryServer = null;

// Connects to MongoDB. The special value "memory" starts an in-memory MongoDB,
// which lets the app run locally without installing or hosting a database.
export async function connectDb(uri) {
  let target = uri;
  if (uri === 'memory') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    memoryServer = await MongoMemoryServer.create();
    target = memoryServer.getUri('hikemate');
    logger.warn('Using in-memory MongoDB: data is lost when the server stops');
  }
  await mongoose.connect(target);
  logger.info('Connected to MongoDB');
  return { usingMemory: Boolean(memoryServer) };
}

export async function disconnectDb() {
  await mongoose.disconnect();
  if (memoryServer) {
    await memoryServer.stop();
    memoryServer = null;
  }
}
