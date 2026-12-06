import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from './ui/Button.jsx';
import Card from './ui/Card.jsx';
import ConfirmDialog from './ui/ConfirmDialog.jsx';
import Field from './ui/Field.jsx';
import StarInput from './StarInput.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useReviewMutations } from '../hooks/useReviewMutations.js';
import { useReviews } from '../hooks/useTrailExtras.js';

function ReviewEditor({ initial, submitLabel, onSubmit, onCancel }) {
  const [rating, setRating] = useState(initial?.rating ?? 0);
  const [comment, setComment] = useState(initial?.comment ?? '');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!rating) {
      setError('Pick a rating from 1 to 5 stars.');
      return;
    }
    setError('');
    setBusy(true);
    try {
      await onSubmit({ rating, comment: comment.trim() });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <StarInput label="Your rating" value={rating} onChange={setRating} error={error} />
      <Field
        as="textarea"
        rows={3}
        label="Your review (optional)"
        placeholder="Trail condition, crowds, water sources, tips…"
        maxLength={1000}
        hint={`${comment.length}/1000`}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
      />
      <div className="flex gap-3">
        <Button type="submit" loading={busy}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

// Write, edit or delete your own review. One review per trail, as the API enforces.
export default function ReviewForm({ slug }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  const { data } = useReviews(slug);
  const { create, update, remove } = useReviewMutations(slug);
  const [editing, setEditing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  if (loading) return null;
  if (!user) {
    return (
      <p className="mt-4 text-sm text-forest-700 dark:text-sand-300">
        <Link
          to="/login"
          state={{ from: pathname }}
          className="font-semibold text-ember-700 dark:text-ember-400 underline"
        >
          Sign in
        </Link>{' '}
        to share your experience of this trail.
      </p>
    );
  }
  if (!data) return null;

  const mine = data.data.find((r) => r.isMine);

  async function run(mutation, body, message) {
    try {
      await mutation.mutateAsync(body);
      toast.success(message);
      setEditing(false);
      setConfirming(false);
    } catch (error) {
      toast.error(error.message);
    }
  }

  if (!mine) {
    return (
      <Card className="mt-4 p-5">
        <h3 className="mb-3 text-lg font-semibold">Write a review</h3>
        <ReviewEditor
          submitLabel="Post review"
          onSubmit={(body) => run(create, body, 'Thanks for your review!')}
        />
      </Card>
    );
  }

  if (editing) {
    return (
      <Card className="mt-4 p-5">
        <h3 className="mb-3 text-lg font-semibold">Edit your review</h3>
        <ReviewEditor
          initial={mine}
          submitLabel="Save changes"
          onSubmit={(body) => run(update, body, 'Review updated')}
          onCancel={() => setEditing(false)}
        />
      </Card>
    );
  }

  return (
    <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl bg-sand-100/70 px-4 py-3 text-sm dark:bg-forest-800/50">
      <span className="flex-1">
        You reviewed this trail. You can edit or delete your review at any time.
      </span>
      <Button variant="ghost" size="sm" onClick={() => setEditing(true)}>
        <Pencil className="h-4 w-4" aria-hidden="true" /> Edit
      </Button>
      <Button variant="ghost" size="sm" onClick={() => setConfirming(true)}>
        <Trash2 className="h-4 w-4" aria-hidden="true" /> Delete
      </Button>
      <ConfirmDialog
        open={confirming}
        title="Delete your review?"
        message="Your rating and comment will be removed from this trail."
        busy={remove.isPending}
        onConfirm={() => run(remove, undefined, 'Review deleted')}
        onClose={() => setConfirming(false)}
      />
    </div>
  );
}
