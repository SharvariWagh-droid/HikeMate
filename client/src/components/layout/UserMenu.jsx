import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ChevronDown, LayoutDashboard, LogOut, User } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAuth } from '../../context/AuthContext.jsx';

export function Avatar({ user, size = 'h-8 w-8' }) {
  const label = user.displayName || user.email || 'Hiker';
  if (user.photoURL) {
    return (
      <img
        src={user.photoURL}
        alt=""
        referrerPolicy="no-referrer"
        className={`${size} rounded-full object-cover`}
      />
    );
  }
  return (
    <span
      aria-hidden="true"
      className={`${size} flex items-center justify-center rounded-full bg-ember-500 text-sm font-bold text-white`}
    >
      {label.charAt(0).toUpperCase()}
    </span>
  );
}

const itemClasses =
  'flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-sand-100 focus-visible:bg-sand-100 dark:hover:bg-forest-800 dark:focus-visible:bg-forest-800';

export default function UserMenu() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close on a click outside the menu or on Escape.
  useEffect(() => {
    if (!open) return undefined;
    const onClick = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', onClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  async function handleSignOut() {
    setOpen(false);
    await signOut();
    toast.success('Signed out. See you on the trail!');
    navigate('/');
  }

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        aria-label="Account menu"
        className="flex items-center gap-1 rounded-full p-0.5"
      >
        <Avatar user={user} />
        <ChevronDown className="h-4 w-4 text-forest-600 dark:text-sand-300" aria-hidden="true" />
      </button>
      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-60 rounded-2xl border border-sand-200 bg-white p-2 shadow-lift dark:border-forest-700 dark:bg-forest-900"
        >
          <div className="border-b border-sand-100 px-3 pb-2 pt-1 dark:border-forest-800">
            <p className="truncate text-sm font-semibold">{user.displayName || 'Hiker'}</p>
            <p className="truncate text-xs text-forest-600 dark:text-sand-300">{user.email}</p>
          </div>
          <div className="pt-1">
            <Link
              role="menuitem"
              to="/dashboard"
              className={itemClasses}
              onClick={() => setOpen(false)}
            >
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" /> Dashboard
            </Link>
            <Link
              role="menuitem"
              to="/profile"
              className={itemClasses}
              onClick={() => setOpen(false)}
            >
              <User className="h-4 w-4" aria-hidden="true" /> Profile
            </Link>
            <button role="menuitem" type="button" className={itemClasses} onClick={handleSignOut}>
              <LogOut className="h-4 w-4" aria-hidden="true" /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
