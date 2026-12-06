import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Bookmark, BookmarkCheck, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';
import Button from './ui/Button.jsx';
import Modal from './ui/Modal.jsx';
import { buttonClasses } from './ui/buttonStyles.js';
import HikeForm from './HikeForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCreateHike, useHikes } from '../hooks/useHikes.js';
import { useWishlistToggle } from '../hooks/useWishlist.js';

function SignedInActions({ trail }) {
  const [logging, setLogging] = useState(false);
  const createHike = useCreateHike();
  const { data: hikes } = useHikes();
  const wishlist = useWishlistToggle(trail._id);
  const timesHiked = hikes?.filter((h) => h.trail?._id === trail._id).length ?? 0;

  async function handleLog(body) {
    try {
      await createHike.mutateAsync({ trailId: trail._id, ...body });
      setLogging(false);
      toast.success(`Logged ${trail.name}. Nice work!`);
    } catch (error) {
      toast.error(error.message);
    }
  }

  async function handleWishlist() {
    try {
      await wishlist.toggle();
      toast.success(wishlist.saved ? 'Removed from your wishlist' : 'Saved to your wishlist');
    } catch (error) {
      toast.error(error.message);
    }
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="accent" onClick={() => setLogging(true)}>
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Mark as completed
        </Button>
        <Button
          variant="secondary"
          onClick={handleWishlist}
          loading={wishlist.isPending}
          aria-pressed={wishlist.saved}
        >
          {wishlist.saved ? (
            <BookmarkCheck
              className="h-4 w-4 text-ember-700 dark:text-ember-400"
              aria-hidden="true"
            />
          ) : (
            <Bookmark className="h-4 w-4" aria-hidden="true" />
          )}
          {wishlist.saved ? 'Saved' : 'Save for later'}
        </Button>
        {timesHiked > 0 && (
          <span className="text-sm text-forest-700 dark:text-sand-300">
            You have completed this trail {timesHiked === 1 ? 'once' : `${timesHiked} times`}.{' '}
            <Link to="/dashboard" className="font-semibold underline">
              See your log
            </Link>
          </span>
        )}
      </div>
      <Modal
        open={logging}
        onClose={() => setLogging(false)}
        title={`Log your hike: ${trail.name}`}
      >
        <HikeForm submitLabel="Save hike" onSubmit={handleLog} onCancel={() => setLogging(false)} />
      </Modal>
    </>
  );
}

// Signed-out visitors see the same buttons, which take them to sign in and back here.
export default function TrailActions({ trail }) {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  if (loading) return null;
  if (user) return <SignedInActions trail={trail} />;
  return (
    <div className="flex flex-wrap gap-3">
      <Link to="/login" state={{ from: pathname }} className={buttonClasses('accent')}>
        <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Mark as completed
      </Link>
      <Link to="/login" state={{ from: pathname }} className={buttonClasses('secondary')}>
        <Bookmark className="h-4 w-4" aria-hidden="true" /> Save for later
      </Link>
    </div>
  );
}
