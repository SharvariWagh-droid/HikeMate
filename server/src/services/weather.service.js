import { fetchElevations, fetchForecast } from './openMeteo.js';
import { pickBestDay, scoreDay } from './hikeability.js';
import { AppError } from '../utils/AppError.js';
import { logger } from '../utils/logger.js';

const CACHE_TTL_MS = 10 * 60 * 1000;
// In-memory cache keyed by trail id. Fine for one API instance; several instances would
// each keep their own copy, which is acceptable for weather data (see docs/SDLC.md).
const cache = new Map();

const WEATHER_SUMMARY = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  48: 'Fog',
  51: 'Light drizzle',
  53: 'Drizzle',
  55: 'Heavy drizzle',
  61: 'Light rain',
  63: 'Rain',
  65: 'Heavy rain',
  80: 'Rain showers',
  81: 'Rain showers',
  82: 'Violent rain showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with hail',
  99: 'Thunderstorm with hail',
};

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

function buildWeather(forecast, elevationM) {
  const d = forecast.daily;
  const days = d.time.map((date, i) => {
    const day = {
      date,
      weatherCode: d.weather_code[i],
      summary: WEATHER_SUMMARY[d.weather_code[i]] ?? 'Mixed conditions',
      tempMaxC: d.temperature_2m_max[i],
      tempMinC: d.temperature_2m_min[i],
      precipProbability: d.precipitation_probability_max[i],
      precipMm: d.precipitation_sum[i],
      windMaxKmh: d.wind_speed_10m_max[i],
      gustMaxKmh: d.wind_gusts_10m_max[i],
      sunrise: d.sunrise[i],
      sunset: d.sunset[i],
    };
    return { ...day, ...scoreDay(day) };
  });

  return {
    timezone: forecast.timezone,
    elevationM: elevationM === null ? null : Math.round(elevationM),
    days,
    bestDay: pickBestDay(days),
    fetchedAt: new Date().toISOString(),
  };
}
