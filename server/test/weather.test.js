import { describe, it, before, after, beforeEach, mock } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import { startTestDb, stopTestDb } from './helpers.js';
import { createApp } from '../src/app.js';
import { seedTrails } from '../src/services/seed.service.js';
import { clearWeatherCache } from '../src/services/weather.service.js';

// A 7-day forecast in Open-Meteo's response format. Day 3 is the calmest.
function fakeForecast() {
  const days = 7;
  const fill = (v) => Array(days).fill(v);
  return {
    timezone: 'Asia/Kolkata',
    daily: {
      time: Array.from({ length: days }, (_, i) => `2026-12-0${i + 1}`),
      weather_code: [95, 61, 0, 1, 2, 3, 80],
      temperature_2m_max: fill(27),
      temperature_2m_min: fill(16),
      precipitation_probability_max: [90, 70, 0, 10, 20, 30, 60],
      precipitation_sum: [30, 12, 0, 0, 1, 2, 8],
      wind_speed_10m_max: fill(12),
      wind_gusts_10m_max: fill(20),
      sunrise: fill('2026-12-01T06:55'),
      sunset: fill('2026-12-01T17:56'),
    },
  };
}

function mockFetch({ forecastOk = true, elevationOk = true } = {}) {
  return mock.method(globalThis, 'fetch', async (url) => {
    const isElevation = String(url).includes('/elevation');
    const ok = isElevation ? elevationOk : forecastOk;
    return {
      ok,
      status: ok ? 200 : 503,
      json: async () => (isElevation ? { elevation: [1586] } : fakeForecast()),
      text: async () => '{"error":true,"reason":"Service unavailable"}',
    };
  });
}

describe('GET /api/v1/trails/:id/weather', () => {
  const app = createApp();
  before(async () => {
    await startTestDb();
    await seedTrails();
  });
  after(stopTestDb);
  beforeEach(() => {
    clearWeatherCache();
    mock.restoreAll();
  });

  it('returns 7 scored days, the best day and the live elevation', async () => {
    mockFetch();
    const res = await request(app).get('/api/v1/trails/kalsubai/weather');
    assert.equal(res.status, 200);
    const { data } = res.body;
    assert.equal(data.days.length, 7);
    assert.equal(data.bestDay, '2026-12-03');
    assert.equal(data.elevationM, 1586);
    assert.equal(data.days[0].summary, 'Thunderstorm');
    assert.ok(data.days[0].score < data.days[2].score);
    assert.equal(data.days[2].sunrise, '2026-12-01T06:55');
  });

  it('serves repeat requests from the 10-minute cache', async () => {
    const fetchMock = mockFetch();
    await request(app).get('/api/v1/trails/kalsubai/weather');
    await request(app).get('/api/v1/trails/kalsubai/weather');
    assert.equal(fetchMock.mock.callCount(), 2); // forecast + elevation, once
  });

  it('answers 502 with a clear message when Open-Meteo is down', async () => {
    mockFetch({ forecastOk: false });
    const res = await request(app).get('/api/v1/trails/kalsubai/weather');
    assert.equal(res.status, 502);
    assert.equal(res.body.error.code, 'WEATHER_UNAVAILABLE');
    assert.match(res.body.error.message, /weather service/i);
  });

  it('still returns the forecast if only the elevation call fails', async () => {
    mockFetch({ elevationOk: false });
    const res = await request(app).get('/api/v1/trails/kalsubai/weather');
    assert.equal(res.status, 200);
    assert.equal(res.body.data.elevationM, null);
    assert.equal(res.body.data.days.length, 7);
  });

  it('returns 404 for an unknown trail without calling Open-Meteo', async () => {
    const fetchMock = mockFetch();
    const res = await request(app).get('/api/v1/trails/nowhere/weather');
    assert.equal(res.status, 404);
    assert.equal(fetchMock.mock.callCount(), 0);
  });
});
