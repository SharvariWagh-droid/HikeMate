// Thin client for the Open-Meteo APIs (free, no API key). https://open-meteo.com
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';
const ELEVATION_URL = 'https://api.open-meteo.com/v1/elevation';
const TIMEOUT_MS = 6000;

const DAILY_FIELDS = [
  'weather_code',
  'temperature_2m_max',
  'temperature_2m_min',
  'precipitation_probability_max',
  'precipitation_sum',
  'wind_speed_10m_max',
  'wind_gusts_10m_max',
  'sunrise',
  'sunset',
];

async function getJson(url) {
  const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  if (!res.ok) {
    // Open-Meteo explains refusals (e.g. rate limits) in a JSON "reason" field.
    const body = await res.text().catch(() => '');
    throw new Error(`Open-Meteo responded with ${res.status}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

// 7-day daily forecast, with times in the trail's local timezone.
export function fetchForecast({ lat, lng }) {
  const params = new URLSearchParams({
    latitude: lat,
    longitude: lng,
    daily: DAILY_FIELDS.join(','),
    timezone: 'auto',
    forecast_days: 7,
  });
  return getJson(`${FORECAST_URL}?${params}`);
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
