import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

let mongo;

// Each test file gets its own throwaway in-memory database.
export async function startTestDb() {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri('hikemate-test'));
}

export async function stopTestDb() {
  await mongoose.disconnect();
  await mongo?.stop();
}

export async function clearTestDb() {
  const collections = Object.values(mongoose.connection.collections);
  await Promise.all(collections.map((c) => c.deleteMany({})));
}

// Fake Firebase: the tokens "alice-token" and "bob-token" are valid, anything else is rejected.
export const USERS = {
  'alice-token': { uid: 'uid-alice', name: 'Alice' },
  'bob-token': { uid: 'uid-bob', name: 'Bob' },
};

export async function fakeVerifier(token) {
  if (!USERS[token]) throw new Error('invalid token');
  return USERS[token];
}

export const asAlice = { Authorization: 'Bearer alice-token' };
export const asBob = { Authorization: 'Bearer bob-token' };
