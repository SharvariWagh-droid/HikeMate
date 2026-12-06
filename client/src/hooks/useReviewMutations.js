import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../lib/api.js';

// Create, edit and delete the signed-in user's review of one trail. A review changes the
// trail's average rating, so the trail and the trail lists are refreshed too.
export function useReviewMutations(slug) {
  const queryClient = useQueryClient();
  const onSuccess = () => {
    queryClient.invalidateQueries({ queryKey: ['reviews', slug] });
    queryClient.invalidateQueries({ queryKey: ['trail', slug] });
    queryClient.invalidateQueries({ queryKey: ['trails'] });
  };
  const url = `/trails/${slug}/reviews`;

  return {
    create: useMutation({
      mutationFn: (body) => apiFetch(url, { method: 'POST', body }),
      onSuccess,
    }),
    update: useMutation({
      mutationFn: (body) => apiFetch(url, { method: 'PATCH', body }),
      onSuccess,
    }),
    remove: useMutation({ mutationFn: () => apiFetch(url, { method: 'DELETE' }), onSuccess }),
  };
}
