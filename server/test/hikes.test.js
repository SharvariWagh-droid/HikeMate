import { describe, it, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { asAlice, asBob, clearTestDb, fakeVerifier, startTestDb, stopTestDb } from './helpers.js';
import { createApp } from '../src/app.js';
import { setTokenVerifier } from '../src/middleware/auth.js';
import { seedTrails } from '../src/services/seed.service.js';
import { Trail } from '../src/models/Trail.js';

describe('hikes API', () => {
  const app = createApp();
  let kalsubai;
  let lohagad;

  before(async () => {
    await startTestDb();
    setTokenVerifier(fakeVerifier);
  });
  after(stopTestDb);
  beforeEach(async () => {
    await clearTestDb();
    await seedTrails();
    kalsubai = await Trail.findOne({ slug: 'kalsubai' });
    lohagad = await Trail.findOne({ slug: 'lohagad' });
  });

  const logHike = (headers, body) => request(app).post('/api/v1/hikes').set(headers).send(body);

  it('creates, lists, updates and deletes a hike', async () => {
    const created = await logHike(asAlice, {
      trailId: String(kalsubai._id),
      completedOn: '2026-11-02',
      rating: 5,
      durationMin: 360,
      notes: 'Clear views from the top',
    });
    assert.equal(created.status, 201);
    assert.equal(created.body.data.trail.name, 'Kalsubai Peak');
    assert.equal(created.body.data.completedOn, '2026-11-02T00:00:00.000Z');
    const id = created.body.data._id;

    const list = await request(app).get('/api/v1/hikes').set(asAlice);
    assert.equal(list.body.data.length, 1);

    const updated = await request(app)
      .patch(`/api/v1/hikes/${id}`)
      .set(asAlice)
      .send({ rating: 4, notes: 'Windy' });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.rating, 4);
    assert.equal(updated.body.data.notes, 'Windy');

    const removed = await request(app).delete(`/api/v1/hikes/${id}`).set(asAlice);
    assert.equal(removed.status, 204);
    const after = await request(app).get('/api/v1/hikes').set(asAlice);
    assert.equal(after.body.data.length, 0);
  });

  it('clears the rating and duration when they are sent as null', async () => {
    const created = await logHike(asAlice, {
      trailId: String(kalsubai._id),
      completedOn: '2026-11-02',
      rating: 5,
      durationMin: 360,
    });
    const updated = await request(app)
      .patch(`/api/v1/hikes/${created.body.data._id}`)
      .set(asAlice)
      .send({ rating: null, durationMin: null });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.rating, undefined);
    assert.equal(updated.body.data.durationMin, undefined);
  });

  it('lists hikes newest first', async () => {
    await logHike(asAlice, { trailId: String(kalsubai._id), completedOn: '2026-01-10' });
    await logHike(asAlice, { trailId: String(lohagad._id), completedOn: '2026-06-10' });
    const list = await request(app).get('/api/v1/hikes').set(asAlice);
    assert.deepEqual(
      list.body.data.map((h) => h.trail.slug),
      ['lohagad', 'kalsubai'],
    );
  });

  it('keeps each user’s hikes private', async () => {
    const alices = await logHike(asAlice, {
      trailId: String(kalsubai._id),
      completedOn: '2026-11-02',
    });
    const id = alices.body.data._id;

    const bobList = await request(app).get('/api/v1/hikes').set(asBob);
    assert.equal(bobList.body.data.length, 0);

    // Bob cannot edit or delete Alice's hike, and cannot even tell that it exists.
    const edit = await request(app).patch(`/api/v1/hikes/${id}`).set(asBob).send({ rating: 1 });
    assert.equal(edit.status, 404);
    const del = await request(app).delete(`/api/v1/hikes/${id}`).set(asBob);
    assert.equal(del.status, 404);

    const aliceList = await request(app).get('/api/v1/hikes').set(asAlice);
    assert.equal(aliceList.body.data[0].rating, undefined);
  });

  it('ignores a uid sent by the client', async () => {
    const res = await logHike(asAlice, {
      trailId: String(kalsubai._id),
      completedOn: '2026-11-02',
      uid: 'uid-bob',
    });
    // Unknown fields are rejected outright, so the client can never choose the owner.
    assert.equal(res.status, 400);
  });

  it('validates the input', async () => {
    const res = await logHike(asAlice, {
      trailId: 'not-an-id',
      completedOn: '2999-01-01',
      rating: 9,
      durationMin: -5,
    });
    assert.equal(res.status, 400);
    const paths = res.body.error.details.map((d) => d.path).sort();
    assert.deepEqual(paths, ['completedOn', 'durationMin', 'rating', 'trailId']);
  });

  it('returns 404 when logging a hike for a trail that does not exist', async () => {
    const res = await logHike(asAlice, {
      trailId: '507f1f77bcf86cd799439011',
      completedOn: '2026-11-02',
    });
    assert.equal(res.status, 404);
  });

  it('rejects an empty update', async () => {
    const created = await logHike(asAlice, {
      trailId: String(kalsubai._id),
      completedOn: '2026-11-02',
    });
    const res = await request(app)
      .patch(`/api/v1/hikes/${created.body.data._id}`)
      .set(asAlice)
      .send({});
    assert.equal(res.status, 400);
  });

  it('returns stats calculated from the user’s own hikes', async () => {
    await logHike(asAlice, { trailId: String(kalsubai._id), completedOn: '2026-11-02' });
    await logHike(asAlice, { trailId: String(lohagad._id), completedOn: '2026-11-20' });
    await logHike(asBob, { trailId: String(lohagad._id), completedOn: '2026-11-21' });

    const res = await request(app).get('/api/v1/hikes/stats').set(asAlice);
    assert.equal(res.status, 200);
    const s = res.body.data;
    assert.equal(s.totalHikes, 2);
    assert.equal(s.totalDistanceKm, kalsubai.distanceKm + lohagad.distanceKm);
    assert.equal(s.totalElevationGainM, kalsubai.elevationGainM + lohagad.elevationGainM);
    assert.equal(s.highestPeak.slug, 'kalsubai');
    assert.equal(s.perMonth.length, 12);
  });
});
