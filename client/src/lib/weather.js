import { apiFetch } from './api.js';
import { FORECAST_URL, buildWeather, forecastParams } from '../../../shared/forecast.js';

// Open-Meteo's free tier limits requests per IP address. Free hosts like Render share
// their IP addresses between many apps, so the API can be refused for the whole day.
// The browser has its own IP address, so it asks Open-Meteo directly in that case.
export async function getTrailWeather(slug, location) {
  try {
    const res = await apiFetch(`/trails/${slug}/weather`);
    return res.data;
  } catch (err) {
    if (err.code !== 'WEATHER_UNAVAILABLE') throw err;
    const res = await fetch(`${FORECAST_URL}?${forecastParams(location)}`);
    if (!res.ok) throw err;
    return buildWeather(await res.json(), null);
  }
}
