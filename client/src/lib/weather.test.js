import { getTrailWeather } from './weather.js';

const location = { lat: 18.7097, lng: 73.4766 };

const errorResponse = (code, status) =>
  new Response(JSON.stringify({ error: { code, message: code } }), { status });

// A 7-day Open-Meteo forecast where only the third day is dry.
function openMeteoForecast() {
  const fill = (v) => Array(7).fill(v);
  return {
    timezone: 'Asia/Kolkata',
    daily: {
      time: Array.from({ length: 7 }, (_, i) => `2026-12-0${i + 1}`),
      weather_code: [61, 61, 0, 61, 61, 61, 61],
      temperature_2m_max: fill(27),
      temperature_2m_min: fill(16),
      precipitation_probability_max: [90, 90, 0, 90, 90, 90, 90],
      precipitation_sum: [20, 20, 0, 20, 20, 20, 20],
      wind_speed_10m_max: fill(10),
      wind_gusts_10m_max: fill(20),
      sunrise: fill('2026-12-01T06:55'),
      sunset: fill('2026-12-01T17:56'),
    },
  };
}

describe('getTrailWeather', () => {
  afterEach(() => vi.restoreAllMocks());

  it('uses the API forecast when the API has one', async () => {
    const data = { days: [], bestDay: null };
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(
      new Response(JSON.stringify({ data }), { status: 200 }),
    );
    await expect(getTrailWeather('lohagad', location)).resolves.toEqual(data);
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('asks Open-Meteo from the browser when the API cannot get the weather', async () => {
    vi.spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(errorResponse('WEATHER_UNAVAILABLE', 502))
      .mockResolvedValueOnce(new Response(JSON.stringify(openMeteoForecast()), { status: 200 }));

    const weather = await getTrailWeather('lohagad', location);

    expect(fetch.mock.calls[1][0]).toContain('api.open-meteo.com/v1/forecast?latitude=18.7097');
    expect(weather.days).toHaveLength(7);
    expect(weather.bestDay).toBe('2026-12-03');
    expect(weather.elevationM).toBeNull();
  });

  it('does not fall back for other API errors', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue(errorResponse('NOT_FOUND', 404));
    await expect(getTrailWeather('nowhere', location)).rejects.toMatchObject({
      code: 'NOT_FOUND',
    });
    expect(fetch).toHaveBeenCalledTimes(1);
  });
});
