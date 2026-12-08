// Thin client for the Open-Meteo APIs (free, no API key). https://open-meteo.com
import { FORECAST_URL, forecastParams } from '../../../shared/forecast.js';

const ELEVATION_URL = 'https://api.open-meteo.com/v1/elevation';
const TIMEOUT_MS = 6000;

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) {
    // Open-Meteo explains refusals (e.g. rate limits) in a JSON "reason" field.
    const body = await res.text().catch(() => '');
    throw new Error(`Open-Meteo responded with ${res.status}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

export function fetchForecast(location) {
  return getJson(`${FORECAST_URL}?${forecastParams(location)}`);
}

// Elevation in metres for up to 100 points per call (Copernicus 90 m terrain model).
export async function fetchElevations(points) {
  const params = new URLSearchParams({
    latitude: points.map((p) => p.lat).join(','),
    longitude: points.map((p) => p.lng).join(','),
  });
  const body = await getJson(`${ELEVATION_URL}?${params}`);
  return body.elevation;
}
