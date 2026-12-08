import { useQuery } from '@tanstack/react-query';
import { apiFetch } from '../lib/api.js';
import { getTrailWeather } from '../lib/weather.js';
import { useAuth } from '../context/AuthContext.jsx';

// 7-day forecast with hike-ability scores. The API caches it for 10 minutes, so we do too.
export function useTrailWeather(slug, location) {
  return useQuery({
    queryKey: ['weather', slug],
    queryFn: () => getTrailWeather(slug, location),
    staleTime: 10 * 60_000,
  });
}

// Reviews plus the rating summary. The uid is part of the key because a signed-in
// viewer gets their own review marked with `isMine`.
export function useReviews(slug) {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['reviews', slug, user?.uid ?? null],
    queryFn: () => apiFetch(`/trails/${slug}/reviews`),
  });
}
