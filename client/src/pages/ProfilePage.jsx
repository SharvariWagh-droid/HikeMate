import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import { Avatar } from '../components/layout/UserMenu.jsx';
import Button from '../components/ui/Button.jsx';
import Card from '../components/ui/Card.jsx';
import ConfirmDialog from '../components/ui/ConfirmDialog.jsx';
import Field from '../components/ui/Field.jsx';
import Skeleton from '../components/ui/Skeleton.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useHikeStats } from '../hooks/useHikes.js';
import { useWishlist } from '../hooks/useWishlist.js';
import { apiFetch } from '../lib/api.js';
import { formatKm } from '../lib/format.js';

function NameForm({ user, updateDisplayName }) {
  const [name, setName] = useState(user.displayName ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmed = name.trim();
    if (trimmed.length < 2 || trimmed.length > 50) {
      setError('Use between 2 and 50 characters.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      await updateDisplayName(trimmed);
      toast.success('Name updated');
    } catch {
      toast.error('Could not update your name. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-wrap items-end gap-3">
      <Field
        label="Display name"
        hint="Shown next to your reviews."
        value={name}
        onChange={(e) => setName(e.target.value)}
        error={error}
        maxLength={50}
        className="min-w-[14rem] flex-1"
      />
      <Button type="submit" loading={busy} disabled={name.trim() === (user.displayName ?? '')}>
        Save name
      </Button>
    </form>
  );
}

function StatsSummary() {
  const stats = useHikeStats();
  const wishlist = useWishlist();
  if (stats.isPending || wishlist.isPending) return <Skeleton className="h-16" />;
  if (stats.isError || wishlist.isError) {
    return (
      <p className="text-sm text-forest-700 dark:text-sand-300">Stats are unavailable right now.</p>
    );
  }
  const items = [
    ['Hikes', stats.data.totalHikes],
    ['Distance', formatKm(stats.data.totalDistanceKm)],
    ['Badges', stats.data.badges.filter((b) => b.earned).length],
    ['Saved trails', wishlist.data.length],
  ];
  return (
    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
      {items.map(([label, value]) => (
        <div key={label}>
          <dt className="text-sm text-forest-700 dark:text-sand-300">{label}</dt>
          <dd className="font-display text-2xl font-semibold">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export default function ProfilePage() {
  const { user, updateDisplayName } = useAuth();
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);

  const deleteData = useMutation({
    mutationFn: () => apiFetch('/me/data', { method: 'DELETE' }),
    onSuccess: () => {
      // The goal lives in this browser, so it is cleared here, not by the API.
      try {
        localStorage.removeItem(`hikemate-goal-${user.uid}`);
      } catch {
        // Storage blocked: nothing was saved there.
      }
      queryClient.invalidateQueries();
    },
  });

  async function handleDelete() {
    try {
      await deleteData.mutateAsync();
      setConfirming(false);
      toast.success('All your HikeMate data was deleted.');
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-10">
      <div className="flex items-center gap-4">
        <Avatar user={user} size="h-16 w-16" />
        <div className="min-w-0">
          <h1 className="truncate font-display text-3xl font-semibold">
            {user.displayName || 'Your profile'}
          </h1>
          <p className="truncate text-forest-700 dark:text-sand-300">{user.email}</p>
        </div>
      </div>

      <Card className="p-6">
        <h2 className="mb-4 text-xl font-semibold">Account</h2>
        <NameForm key={user.displayName} user={user} updateDisplayName={updateDisplayName} />
      </Card>

      <Card className="p-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">Your stats</h2>
          <Link
            to="/dashboard"
            className="text-sm font-semibold text-ember-700 dark:text-ember-400 underline"
          >
            Open dashboard
          </Link>
        </div>
        <StatsSummary />
      </Card>

      <Card className="p-6">
        <h2 className="text-xl font-semibold">Delete my data</h2>
        <p className="mt-2 text-sm text-forest-700 dark:text-sand-300">
          Permanently deletes your hikes, reviews, wishlist and yearly goal from HikeMate. Your
          sign-in account stays, so you can start fresh at any time.
        </p>
        <Button variant="danger" className="mt-4" onClick={() => setConfirming(true)}>
          <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete my data
        </Button>
      </Card>

      <ConfirmDialog
        open={confirming}
        title="Delete all your HikeMate data?"
        message="Your hikes, reviews and wishlist will be removed for good. This cannot be undone."
        confirmLabel="Yes, delete everything"
        busy={deleteData.isPending}
        onConfirm={handleDelete}
        onClose={() => setConfirming(false)}
      />
    </div>
  );
}
