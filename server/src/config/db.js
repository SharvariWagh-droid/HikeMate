import { mkdir, rm } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import mongoose from 'mongoose';
import { logger } from '../utils/logger.js';

let memoryServer = null;

// A force-killed process cannot delete its temporary database, so we always use this one
// folder and empty it on start. At most one copy ever sits on disk.
const MEMORY_DB_PATH = path.join(os.tmpdir(), 'hikemate-memory-db');

// Connects to MongoDB. The special value "memory" starts a throwaway local MongoDB,
// which lets the app run without installing or hosting a database.
export async function connectDb(uri) {
  let target = uri;
  if (uri === 'memory') {
    const { MongoMemoryServer } = await import('mongodb-memory-server');
    await rm(MEMORY_DB_PATH, { recursive: true, force: true });
    await mkdir(MEMORY_DB_PATH, { recursive: true });
    memoryServer = await MongoMemoryServer.create({ instance: { dbPath: MEMORY_DB_PATH } });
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
