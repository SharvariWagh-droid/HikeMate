import { keepPreviousData, useQueries, useQuery } from '@tanstack/react-query';
import { apiFetch, toQueryString } from '../lib/api.js';

// List of trails for the given filters. Keeps showing the previous page while the next
// one loads, so the grid does not flash empty when you change a filter.
export function useTrails(params) {
  return useQuery({
    queryKey: ['trails', params],
    queryFn: () => apiFetch(`/trails${toQueryString(params)}`),
    placeholderData: keepPreviousData,
  });
}

export function useTrail(slug) {
  return useQuery({
    queryKey: ['trail', slug],
    queryFn: () => apiFetch(`/trails/${slug}`).then((r) => r.data),
  });
}

// Several specific trails at once, e.g. the hand-picked ones on the landing page.
export function useTrailsBySlug(slugs) {
  return useQueries({
    queries: slugs.map((slug) => ({
      queryKey: ['trail', slug],
      queryFn: () => apiFetch(`/trails/${slug}`).then((r) => r.data),
    })),
  });
}

export function useRegions() {
  return useQuery({
    queryKey: ['regions'],
    queryFn: () => apiFetch('/trails/regions').then((r) => r.data),
    staleTime: Infinity,
  });
}
