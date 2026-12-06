import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiFetch } from '../lib/api.js';
import { useAuth } from '../context/AuthContext.jsx';

export function useWishlist() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['wishlist'],
    queryFn: () => apiFetch('/wishlist').then((r) => r.data),
    enabled: Boolean(user),
  });
}

// One hook for the bookmark button: `saved` says whether the trail is in the list,
// `toggle` adds or removes it.
export function useWishlistToggle(trailId) {
  const queryClient = useQueryClient();
  const { data: items } = useWishlist();
  const saved = items?.some((item) => item.trail._id === trailId) ?? false;

  const mutation = useMutation({
    mutationFn: () =>
      saved
        ? apiFetch(`/wishlist/${trailId}`, { method: 'DELETE' })
        : apiFetch('/wishlist', { method: 'POST', body: { trailId } }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['wishlist'] }),
  });

  return { saved, toggle: mutation.mutateAsync, isPending: mutation.isPending };
}
