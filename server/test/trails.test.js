import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { startTestDb, stopTestDb } from './helpers.js';
import { createApp } from '../src/app.js';
import { seedTrails } from '../src/services/seed.service.js';
import { Trail } from '../src/models/Trail.js';
import { trails as dataset } from '../src/data/trails.js';

describe('trails API', () => {
  const app = createApp();
  before(async () => {
    await startTestDb();
    await seedTrails();
  });
  after(stopTestDb);

  it('seeding twice is idempotent', async () => {
    const second = await seedTrails();
    assert.equal(second.inserted, 0);
    assert.equal(await Trail.countDocuments(), dataset.length);
  });

  it('every seeded trail is marked approximate', async () => {
    assert.equal(await Trail.countDocuments({ dataQuality: { $ne: 'approximate' } }), 0);
  });

  it('lists trails with default pagination', async () => {
    const res = await request(app).get('/api/v1/trails');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.length, 12);
    assert.deepEqual(res.body.pagination, {
      page: 1,
      limit: 12,
      total: dataset.length,
      totalPages: Math.ceil(dataset.length / 12),
    });
  });

  it('returns the last page with the remaining trails', async () => {
    const lastPage = Math.ceil(dataset.length / 10);
    const res = await request(app).get(`/api/v1/trails?limit=10&page=${lastPage}`);
    assert.equal(res.body.data.length, dataset.length - (lastPage - 1) * 10);
  });

  it('filters by difficulty list and distance range', async () => {
    const res = await request(app).get(
      '/api/v1/trails?difficulty=Easy,Moderate&minKm=5&maxKm=10&limit=100',
    );
    assert.equal(res.status, 200);
    const expected = dataset.filter(
      (t) => ['Easy', 'Moderate'].includes(t.difficulty) && t.distanceKm >= 5 && t.distanceKm <= 10,
    );
    assert.equal(res.body.pagination.total, expected.length);
    for (const t of res.body.data) {
      assert.ok(['Easy', 'Moderate'].includes(t.difficulty));
      assert.ok(t.distanceKm >= 5 && t.distanceKm <= 10);
    }
  });

  it('filters by state and season', async () => {
    const res = await request(app).get('/api/v1/trails?state=Uttarakhand&season=Winter&limit=100');
    const expected = dataset.filter(
      (t) => t.state === 'Uttarakhand' && t.bestSeason.includes('Winter'),
    );
    assert.equal(res.body.pagination.total, expected.length);
    assert.ok(expected.length > 0);
  });

  it('searches by name, case-insensitively, and treats regex characters literally', async () => {
    const res = await request(app).get('/api/v1/trails?q=KALSU');
    assert.equal(res.body.data[0].slug, 'kalsubai');
    const weird = await request(app).get('/api/v1/trails?q=' + encodeURIComponent('.*('));
    assert.equal(weird.status, 200);
    assert.equal(weird.body.pagination.total, 0);
  });

  it('sorts by distance, longest first', async () => {
    const res = await request(app).get('/api/v1/trails?sort=-distance&limit=100');
    const distances = res.body.data.map((t) => t.distanceKm);
    assert.deepEqual(
      distances,
      [...distances].sort((a, b) => b - a),
    );
  });

  it('rejects invalid query values with a 400 and details', async () => {
    const res = await request(app).get('/api/v1/trails?difficulty=Extreme&limit=500');
    assert.equal(res.status, 400);
    assert.equal(res.body.error.code, 'BAD_REQUEST');
    const paths = res.body.error.details.map((d) => d.path);
    assert.ok(paths.some((p) => p.startsWith('difficulty')));
    assert.ok(paths.includes('limit'));
  });

  it('rejects minKm greater than maxKm', async () => {
    const res = await request(app).get('/api/v1/trails?minKm=10&maxKm=5');
    assert.equal(res.status, 400);
  });

  it('gets one trail by slug and by id', async () => {
    const bySlug = await request(app).get('/api/v1/trails/kalsubai');
    assert.equal(bySlug.status, 200);
    assert.equal(bySlug.body.data.name, 'Kalsubai Peak');
    const byId = await request(app).get(`/api/v1/trails/${bySlug.body.data._id}`);
    assert.equal(byId.body.data.slug, 'kalsubai');
  });

  it('returns 404 for an unknown trail', async () => {
    const res = await request(app).get('/api/v1/trails/not-a-real-trail');
    assert.equal(res.status, 404);
    assert.equal(res.body.error.code, 'NOT_FOUND');
  });

  it('lists distinct states in alphabetical order', async () => {
    const res = await request(app).get('/api/v1/trails/states');
    const expected = [...new Set(dataset.map((t) => t.state))].sort();
    assert.deepEqual(res.body.data, expected);
  });
});
