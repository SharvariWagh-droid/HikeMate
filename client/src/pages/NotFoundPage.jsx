import { Link } from 'react-router-dom';
import { Signpost } from 'lucide-react';
import { buttonClasses } from '../components/ui/buttonStyles.js';

export default function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-6 py-24 text-center">
      <Signpost className="mb-4 h-12 w-12 text-forest-600" aria-hidden="true" />
      <p className="font-display text-sm text-ember-700 dark:text-ember-400">404</p>
      <h1 className="mt-2 text-3xl font-semibold">This trail does not exist</h1>
      <p className="mt-3 text-forest-700 dark:text-sand-300">
        The page you are looking for has moved or never existed. Let us get you back on track.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/explore" className={buttonClasses('primary')}>
          Explore trails
        </Link>
        <Link to="/" className={buttonClasses('secondary')}>
          Go home
        </Link>
      </div>
    </div>
  );
}
