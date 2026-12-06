import { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext.jsx';
import { buttonClasses } from '../ui/buttonStyles.js';
import Logo from './Logo.jsx';
import ThemeToggle from './ThemeToggle.jsx';
import UserMenu, { Avatar } from './UserMenu.jsx';

const linkClasses = ({ isActive }) =>
  `rounded-full px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? 'bg-forest-100 text-forest-900 dark:bg-forest-800 dark:text-sand-50'
      : 'text-forest-700 hover:text-forest-950 dark:text-sand-300 dark:hover:text-sand-50'
  }`;

export default function Navbar() {
  const { user, loading } = useAuth();
  const { pathname } = useLocation();
  // The mobile menu remembers the page it was opened on, so it closes itself on navigation.
  const [menuOpenOn, setMenuOpenOn] = useState(null);
  const menuOpen = menuOpenOn === pathname;

  const links = [
    { to: '/explore', label: 'Explore' },
    ...(user
      ? [
          { to: '/dashboard', label: 'Dashboard' },
          { to: '/wishlist', label: 'Wishlist' },
        ]
      : []),
  ];

  return (
    <header className="sticky top-0 z-[1000] border-b border-sand-200/80 bg-sand-50/90 backdrop-blur dark:border-forest-800 dark:bg-forest-950/90">
      <nav
        aria-label="Main"
        className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6"
      >
        <Logo />

        <div className="hidden items-center gap-1 md:flex">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} className={linkClasses}>
              {l.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          {/* Render nothing while Firebase restores the session, to avoid a "Sign in" flash. */}
          {!loading && (
            <div className="hidden md:block">
              {user ? (
                <UserMenu />
              ) : (
                <Link to="/login" className={buttonClasses('primary', 'sm')}>
                  Sign in
                </Link>
              )}
            </div>
          )}
          <button
            type="button"
            className="rounded-full p-2 text-forest-800 hover:bg-forest-100 dark:text-sand-100 dark:hover:bg-forest-800 md:hidden"
            onClick={() => setMenuOpenOn(menuOpen ? null : pathname)}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          >
            {menuOpen ? (
              <X className="h-6 w-6" aria-hidden="true" />
            ) : (
              <Menu className="h-6 w-6" aria-hidden="true" />
            )}
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div
          id="mobile-menu"
          className="border-t border-sand-200 px-4 pb-4 pt-2 dark:border-forest-800 md:hidden"
        >
          {user && (
            <div className="mb-2 flex items-center gap-3 px-3 py-2">
              <Avatar user={user} size="h-10 w-10" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{user.displayName || 'Hiker'}</p>
                <p className="truncate text-sm text-forest-600 dark:text-sand-300">{user.email}</p>
              </div>
            </div>
          )}
          <div className="flex flex-col gap-1">
            {links.map((l) => (
              <NavLink key={l.to} to={l.to} className={linkClasses}>
                {l.label}
              </NavLink>
            ))}
            {user ? (
              <NavLink to="/profile" className={linkClasses}>
                Profile
              </NavLink>
            ) : (
              <Link to="/login" className={buttonClasses('primary', 'md', 'mt-2')}>
                Sign in
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
