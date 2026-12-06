import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { asAlice, asBob, clearTestDb, fakeVerifier, startTestDb, stopTestDb } from './helpers.js';
import { createApp } from '../src/app.js';
import { setTokenVerifier } from '../src/middleware/auth.js';
import { seedTrails } from '../src/services/seed.service.js';
import { Trail } from '../src/models/Trail.js';
import { Review } from '../src/models/Review.js';
import { openApiSpec } from '../src/docs/openapi.js';

const app = createApp();
let kalsubai;

before(async () => {
  await startTestDb();
  setTokenVerifier(fakeVerifier);
});
after(stopTestDb);
beforeEach(async () => {
  await clearTestDb();
  await Review.syncIndexes(); // clearTestDb keeps indexes, but make sure the unique one exists
  await seedTrails();
  kalsubai = await Trail.findOne({ slug: 'kalsubai' });
});

const reviewsUrl = '/api/v1/trails/kalsubai/reviews';

describe('reviews', () => {
  it('allows only one review per user per trail', async () => {
    const first = await request(app)
      .post(reviewsUrl)
      .set(asAlice)
      .send({ rating: 5, comment: 'Superb' });
    assert.equal(first.status, 201);
    assert.equal(first.body.data.userName, 'Alice');
    assert.equal(first.body.data.uid, undefined);

    const second = await request(app).post(reviewsUrl).set(asAlice).send({ rating: 3 });
    assert.equal(second.status, 409);
    assert.equal(second.body.error.code, 'CONFLICT');
  });

  it('enforces uniqueness in the database too', async () => {
    await Review.create({ uid: 'u1', userName: 'U', trail: kalsubai._id, rating: 4 });
    await assert.rejects(
      Review.create({ uid: 'u1', userName: 'U', trail: kalsubai._id, rating: 2 }),
      /duplicate key/,
    );
  });

  it('keeps the trail rating summary in sync on create, edit and delete', async () => {
    await request(app).post(reviewsUrl).set(asAlice).send({ rating: 5 });
    await request(app).post(reviewsUrl).set(asBob).send({ rating: 2 });
    let trail = await Trail.findById(kalsubai._id);
    assert.equal(trail.ratingAvg, 3.5);
    assert.equal(trail.ratingCount, 2);

    const edit = await request(app)
      .patch(reviewsUrl)
      .set(asBob)
      .send({ rating: 4, comment: 'Better on a second visit' });
    assert.equal(edit.status, 200);
    trail = await Trail.findById(kalsubai._id);
    assert.equal(trail.ratingAvg, 4.5);

    const del = await request(app).delete(reviewsUrl).set(asAlice);
    assert.equal(del.status, 204);
    trail = await Trail.findById(kalsubai._id);
    assert.equal(trail.ratingAvg, 4);
    assert.equal(trail.ratingCount, 1);
  });

  it('lists reviews publicly and marks the viewer’s own review', async () => {
    await request(app).post(reviewsUrl).set(asAlice).send({ rating: 5 });
    await request(app).post(reviewsUrl).set(asBob).send({ rating: 4 });

    const anonymous = await request(app).get(reviewsUrl);
    assert.equal(anonymous.status, 200);
    assert.equal(anonymous.body.data.length, 2);
    assert.ok(anonymous.body.data.every((r) => r.isMine === false && r.uid === undefined));
    assert.deepEqual(anonymous.body.summary, { ratingAvg: 4.5, ratingCount: 2 });

    const asAliceView = await request(app).get(reviewsUrl).set(asAlice);
    const mine = asAliceView.body.data.filter((r) => r.isMine);
    assert.equal(mine.length, 1);
    assert.equal(mine[0].userName, 'Alice');
  });

  it('cannot edit or delete a review that does not exist', async () => {
    assert.equal((await request(app).patch(reviewsUrl).set(asBob).send({ rating: 2 })).status, 404);
    assert.equal((await request(app).delete(reviewsUrl).set(asBob)).status, 404);
  });

  it('validates the rating', async () => {
    const res = await request(app).post(reviewsUrl).set(asAlice).send({ rating: 6 });
    assert.equal(res.status, 400);
  });
});

describe('wishlist', () => {
  it('adds, lists and removes trails, scoped to the user', async () => {
    const id = String(kalsubai._id);
    assert.equal(
      (await request(app).post('/api/v1/wishlist').set(asAlice).send({ trailId: id })).status,
      201,
    );
    // Saving again is harmless.
    assert.equal(
      (await request(app).post('/api/v1/wishlist').set(asAlice).send({ trailId: id })).status,
      200,
    );

    const list = await request(app).get('/api/v1/wishlist').set(asAlice);
    assert.equal(list.body.data.length, 1);
    assert.equal(list.body.data[0].trail.slug, 'kalsubai');
    assert.equal((await request(app).get('/api/v1/wishlist').set(asBob)).body.data.length, 0);

    assert.equal((await request(app).delete(`/api/v1/wishlist/${id}`).set(asBob)).status, 404);
    assert.equal((await request(app).delete(`/api/v1/wishlist/${id}`).set(asAlice)).status, 204);
    assert.equal((await request(app).get('/api/v1/wishlist').set(asAlice)).body.data.length, 0);
  });

  it('returns 404 for an unknown trail', async () => {
    const res = await request(app)
      .post('/api/v1/wishlist')
      .set(asAlice)
      .send({ trailId: '507f1f77bcf86cd799439011' });
    assert.equal(res.status, 404);
  });
});

describe('DELETE /me/data', () => {
  it('removes only the caller’s data and fixes ratings', async () => {
    const trailId = String(kalsubai._id);
    await request(app)
      .post('/api/v1/hikes')
      .set(asAlice)
      .send({ trailId, completedOn: '2026-11-02' });
    await request(app).post('/api/v1/wishlist').set(asAlice).send({ trailId });
    await request(app).post(reviewsUrl).set(asAlice).send({ rating: 1 });
    await request(app).post(reviewsUrl).set(asBob).send({ rating: 5 });
    await request(app)
      .post('/api/v1/hikes')
      .set(asBob)
      .send({ trailId, completedOn: '2026-11-03' });

    const res = await request(app).delete('/api/v1/me/data').set(asAlice);
    assert.equal(res.status, 200);
    assert.deepEqual(res.body.data.deleted, { hikes: 1, reviews: 1, wishlist: 1 });

    assert.equal((await request(app).get('/api/v1/hikes').set(asAlice)).body.data.length, 0);
    assert.equal((await request(app).get('/api/v1/hikes').set(asBob)).body.data.length, 1);
    const trail = await Trail.findById(kalsubai._id);
    assert.equal(trail.ratingAvg, 5);
    assert.equal(trail.ratingCount, 1);
  });
});

describe('OpenAPI docs', () => {
  it('serves the spec and Swagger UI', async () => {
    const spec = await request(app).get('/api/docs/openapi.json');
    assert.equal(spec.status, 200);
    assert.equal(spec.body.info.title, 'HikeMate API');
    const ui = await request(app).get('/api/docs/');
    assert.equal(ui.status, 200);
    assert.match(ui.text, /HikeMate API docs/);
  });

  it('documents every endpoint the API serves', () => {
    const documented = Object.entries(openApiSpec.paths).flatMap(([path, ops]) =>
      Object.keys(ops)
        .filter((k) => k !== 'parameters')
        .map((m) => `${m.toUpperCase()} ${path}`),
    );
    const expected = [
      'GET /api/health',
      'GET /api/v1/trails',
      'GET /api/v1/trails/regions',
      'GET /api/v1/trails/{idOrSlug}',
      'GET /api/v1/trails/{idOrSlug}/weather',
      'GET /api/v1/trails/{idOrSlug}/reviews',
      'POST /api/v1/trails/{idOrSlug}/reviews',
      'PATCH /api/v1/trails/{idOrSlug}/reviews',
      'DELETE /api/v1/trails/{idOrSlug}/reviews',
      'GET /api/v1/hikes',
      'POST /api/v1/hikes',
      'GET /api/v1/hikes/stats',
      'PATCH /api/v1/hikes/{id}',
      'DELETE /api/v1/hikes/{id}',
      'GET /api/v1/wishlist',
      'POST /api/v1/wishlist',
      'DELETE /api/v1/wishlist/{trailId}',
      'DELETE /api/v1/me/data',
    ];
    assert.deepEqual(documented.sort(), expected.sort());
  });
});
