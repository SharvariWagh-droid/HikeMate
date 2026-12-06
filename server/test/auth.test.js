import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { fakeVerifier, startTestDb, stopTestDb } from './helpers.js';
import { createApp } from '../src/app.js';
import { setTokenVerifier } from '../src/middleware/auth.js';
import { AppError } from '../src/utils/AppError.js';

const PROTECTED = [
  ['get', '/api/v1/hikes'],
  ['post', '/api/v1/hikes'],
  ['get', '/api/v1/hikes/stats'],
  ['patch', '/api/v1/hikes/507f1f77bcf86cd799439011'],
  ['delete', '/api/v1/hikes/507f1f77bcf86cd799439011'],
  ['get', '/api/v1/wishlist'],
  ['post', '/api/v1/wishlist'],
  ['delete', '/api/v1/wishlist/507f1f77bcf86cd799439011'],
  ['post', '/api/v1/trails/kalsubai/reviews'],
  ['patch', '/api/v1/trails/kalsubai/reviews'],
  ['delete', '/api/v1/trails/kalsubai/reviews'],
  ['delete', '/api/v1/me/data'],
];

describe('authentication', () => {
  const app = createApp();
  before(async () => {
    await startTestDb();
    setTokenVerifier(fakeVerifier);
  });
  after(stopTestDb);

  for (const [method, path] of PROTECTED) {
    it(`${method.toUpperCase()} ${path} rejects a request without a token`, async () => {
      const res = await request(app)[method](path);
      assert.equal(res.status, 401);
      assert.equal(res.body.error.code, 'UNAUTHORIZED');
    });
  }

  it('rejects an invalid token', async () => {
    const res = await request(app).get('/api/v1/hikes').set('Authorization', 'Bearer forged');
    assert.equal(res.status, 401);
    assert.match(res.body.error.message, /sign in again/);
  });

  it('rejects a header without the Bearer scheme', async () => {
    const res = await request(app).get('/api/v1/hikes').set('Authorization', 'alice-token');
    assert.equal(res.status, 401);
  });

  it('accepts a valid token', async () => {
    const res = await request(app).get('/api/v1/hikes').set('Authorization', 'Bearer alice-token');
    assert.equal(res.status, 200);
  });

  it('answers 503 when Firebase is not configured on the server', async () => {
    setTokenVerifier(async () => {
      throw new AppError(503, 'AUTH_NOT_CONFIGURED', 'Sign-in is not configured on this server');
    });
    const res = await request(app).get('/api/v1/hikes').set('Authorization', 'Bearer anything');
    assert.equal(res.status, 503);
    assert.equal(res.body.error.code, 'AUTH_NOT_CONFIGURED');
    setTokenVerifier(fakeVerifier);
  });
});
