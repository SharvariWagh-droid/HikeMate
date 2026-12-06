import { Link } from 'react-router-dom';
import { LogoMark } from './Logo.jsx';

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-sand-200 bg-sand-100/60 dark:border-forest-800 dark:bg-forest-900/40">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3">
        <div>
          <div className="flex items-center gap-2">
            <LogoMark className="h-7 w-7" />
            <span className="font-display text-lg font-semibold">HikeMate</span>
          </div>
          <p className="mt-3 max-w-xs text-sm text-forest-700 dark:text-sand-300">
            Discover trails in the Western Ghats, check conditions before you go, and keep a log of
            every summit.
          </p>
        </div>
        <nav aria-label="Footer" className="text-sm">
          <h2 className="mb-2 font-sans text-xs font-semibold uppercase tracking-wider text-forest-600 dark:text-sand-400">
            HikeMate
          </h2>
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
        <div className="text-sm text-forest-700 dark:text-sand-300">
          <h2 className="mb-2 font-sans text-xs font-semibold uppercase tracking-wider text-forest-600 dark:text-sand-400">
            Data
          </h2>
          <p>
            Weather and elevation by{' '}
            <a
              href="https://open-meteo.com/"
              className="underline"
              target="_blank"
              rel="noreferrer"
            >
              Open-Meteo
            </a>
            . Maps ©{' '}
            <a
              href="https://www.openstreetmap.org/copyright"
              className="underline"
              target="_blank"
              rel="noreferrer"
            >
              OpenStreetMap
            </a>{' '}
            contributors. Trail photos from Wikimedia Commons (
            <Link to="/credits" className="underline">
              photo credits
            </Link>
            ).
          </p>
          <p className="mt-2">
            Trail figures are approximate. Always check local conditions before you hike.
          </p>
        </div>
      </div>
      <p className="border-t border-sand-200 py-4 text-center text-xs text-forest-600 dark:border-forest-800 dark:text-sand-400">
        © {new Date().getFullYear()} HikeMate
      </p>
    </footer>
  );
}
