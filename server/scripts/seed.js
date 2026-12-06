// Seeds the trail dataset into the database in MONGODB_URI. Safe to run any number of times.
// Usage: npm run seed -w server
import { env } from '../src/config/env.js';
import { connectDb, disconnectDb } from '../src/config/db.js';
import { seedTrails } from '../src/services/seed.service.js';

if (env.MONGODB_URI === 'memory') {
  console.error(
    'MONGODB_URI is "memory": the in-memory database seeds itself when the API starts.',
  );
  console.error('Set a real MONGODB_URI in server/.env to seed a persistent database.');
  process.exit(1);
}

await connectDb(env.MONGODB_URI);
const result = await seedTrails();
console.log(
  `Seed complete: ${result.inserted} inserted, ${result.existing} already present (refreshed), ${result.total} in dataset.`,
);
await disconnectDb();
