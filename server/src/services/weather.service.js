import { fetchElevations, fetchForecast } from './openMeteo.js';
import { buildWeather } from '../../../shared/forecast.js';
import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

const CACHE_TTL_MS = 10 * 60 * 1000;
// In-memory cache keyed by trail id. Fine for one API instance; several instances would
// each keep their own copy, which is acceptable for weather data (see docs/SDLC.md).
const cache = new Map();

export function clearWeatherCache() {
  cache.clear();
}

export async function getTrailWeather(trail) {
  const key = String(trail._id);
  const cached = cache.get(key);
  if (cached && cached.expiresAt > Date.now()) return cached.data;

  // Elevation is a nice extra: if only that call fails, still return the forecast.
  const [forecastResult, elevationResult] = await Promise.allSettled([
    fetchForecast(trail.location),
    fetchElevations([trail.location]),
  ]);
  if (forecastResult.status === 'rejected') {
    logger.warn({ err: forecastResult.reason, trail: trail.slug }, 'Open-Meteo forecast failed');
    throw new AppError(
      502,
      'WEATHER_UNAVAILABLE',
      'The weather service is not responding right now. Please try again later.',
    );
  }

  const data = buildWeather(
    forecastResult.value,
    elevationResult.status === 'fulfilled' ? elevationResult.value[0] : null,
  );
  cache.set(key, { data, expiresAt: Date.now() + CACHE_TTL_MS });
  return data;
}
