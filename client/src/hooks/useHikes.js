import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';

// Hikes and stats belong to the signed-in user, so they are only fetched once signed in.
export function useHikes() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['hikes'],
    queryFn: () => apiFetch('/hikes').then((r) => r.data),
    enabled: Boolean(user),
  });
}

export function useHikeStats() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['stats'],
    queryFn: () => apiFetch('/hikes/stats').then((r) => r.data),
    enabled: Boolean(user),
  });
}

// After any change, refetch the history and the stats built from it.
function useHikeMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['hikes'] });
      queryClient.invalidateQueries({ queryKey: ['stats'] });
    },
  });
}

export function useCreateHike() {
  return useHikeMutation((body) =>
    apiFetch('/hikes', { method: 'POST', body }).then((r) => r.data),
  );
}

export function useUpdateHike() {
  return useHikeMutation(({ id, ...body }) =>
    apiFetch(`/hikes/${id}`, { method: 'PATCH', body }).then((r) => r.data),
  );
}

export function useDeleteHike() {
  return useHikeMutation((id) => apiFetch(`/hikes/${id}`, { method: 'DELETE' }));
}
