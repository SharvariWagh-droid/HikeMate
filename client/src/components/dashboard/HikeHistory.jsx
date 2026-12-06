import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Clock, Pencil, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Badge from '../ui/Badge.jsx';
import Button from '../ui/Button.jsx';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';
import Modal from '../ui/Modal.jsx';
import { difficultyTone } from '../ui/difficulty.js';
import HikeForm from '../HikeForm.jsx';
import StarRating from '../StarRating.jsx';
import { useDeleteHike, useUpdateHike } from '../../hooks/useHikes.js';
import { formatDate, formatKm, formatMinutes } from '../../lib/format.js';

export default function HikeHistory({ hikes }) {
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const updateHike = useUpdateHike();
  const deleteHike = useDeleteHike();

  async function handleUpdate(body) {
    try {
      await updateHike.mutateAsync({ id: editing._id, ...body });
      setEditing(null);
      toast.success('Hike updated');
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function handleDelete() {
    try {
      await deleteHike.mutateAsync(deleting._id);
      setDeleting(null);
      toast.success('Hike deleted');
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <>
      <ul className="divide-y divide-sand-200 rounded-2xl border border-sand-200 bg-white dark:divide-forest-800 dark:border-forest-800 dark:bg-forest-900">
        {hikes.map((hike) => (
          <li key={hike._id} className="flex flex-wrap items-start gap-4 p-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                {hike.trail ? (
                  <Link to={`/trails/${hike.trail.slug}`} className="font-semibold hover:underline">
                    {hike.trail.name}
                  </Link>
                ) : (
                  <span className="font-semibold">Trail no longer listed</span>
                )}
                {hike.trail && (
                  <Badge tone={difficultyTone[hike.trail.difficulty]}>
                    {hike.trail.difficulty}
                  </Badge>
                )}
              </div>
              <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-forest-700 dark:text-sand-300">
                <span>{formatDate(hike.completedOn)}</span>
                {hike.trail && <span>{formatKm(hike.trail.distanceKm)}</span>}
                {hike.durationMin && (
                  <span className="flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />{' '}
                    {formatMinutes(hike.durationMin)}
                  </span>
                )}
                {hike.rating && <StarRating value={hike.rating} size="h-3.5 w-3.5" />}
              </p>
              {hike.notes && (
                <p className="mt-2 text-sm text-forest-800 dark:text-sand-200">{hike.notes}</p>
              )}
            </div>
            <div className="flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setEditing(hike)}
                aria-label={`Edit hike on ${formatDate(hike.completedOn)}`}
              >
                <Pencil className="h-4 w-4" aria-hidden="true" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setDeleting(hike)}
                aria-label={`Delete hike on ${formatDate(hike.completedOn)}`}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </Button>
            </div>
          </li>
        ))}
      </ul>

      <Modal open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit hike">
        {editing && (
          <HikeForm
            hike={editing}
            submitLabel="Save changes"
            onSubmit={handleUpdate}
            onCancel={() => setEditing(null)}
          />
        )}
      </Modal>
      <ConfirmDialog
        open={Boolean(deleting)}
        title="Delete this hike?"
        message="It will be removed from your history and stats. This cannot be undone."
        busy={deleteHike.isPending}
        onConfirm={handleDelete}
        onClose={() => setDeleting(null)}
      />
    </>
  );
}
