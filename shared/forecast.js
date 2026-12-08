// Turns an Open-Meteo daily forecast into HikeMate's scored 7-day forecast.
// Shared by the API and the browser, so both score the weather the same way.
import { pickBestDay, scoreDay } from './hikeability.js';

export const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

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

// Query string for a 7-day forecast, with times in the trail's local timezone.
export function forecastParams({ lat, lng }) {
  return new URLSearchParams({
    latitude: lat,
    longitude: lng,
    daily: DAILY_FIELDS.join(','),
    timezone: 'auto',
    forecast_days: 7,
  });
}

export function buildWeather(forecast, elevationM) {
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
