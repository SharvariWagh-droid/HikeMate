import { Link } from 'react-router-dom';
import { LogoMark } from './Logo.jsx';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-sand-200 bg-sand-100/60 dark:border-forest-800 dark:bg-forest-900/40">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-10 sm:flex-row sm:justify-between sm:px-6">
        <div>
          <div className="flex items-center gap-2">
            <LogoMark className="h-7 w-7" />
            <span className="font-display text-lg font-semibold">HikeMate</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-forest-700 dark:text-sand-300">
            Discover treks across India, check conditions before you go, and keep a log of every
            summit.
          </p>
        </div>
        <nav aria-label="Footer" className="text-sm">
          <ul className="space-y-1.5">
            <li>
              <Link to="/explore" className="hover:underline">
                Explore trails
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="hover:underline">
                Your progress
              </Link>
            </li>
            <li>
              <Link to="/wishlist" className="hover:underline">
                Wishlist
              </Link>
            </li>
          </ul>
        </nav>
      </div>
      {/* The weather data and photo licences require a credit, so it stays as one short line. */}
      <p className="border-t border-sand-200 px-4 py-4 text-center text-xs text-forest-600 dark:border-forest-800 dark:text-sand-400">
        © {new Date().getFullYear()} HikeMate · Weather by{' '}
        <a href="https://open-meteo.com/" className="underline" target="_blank" rel="noreferrer">
          Open-Meteo
        </a>{' '}
        ·{' '}
        <Link to="/credits" className="underline">
          Photo credits
        </Link>
      </p>
    </footer>
  );
}
