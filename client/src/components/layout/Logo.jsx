import { Link } from 'react-router-dom';

export function LogoMark({ className = 'h-8 w-8' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
      <rect width="32" height="32" rx="8" className="fill-forest-800 dark:fill-forest-600" />
      <path d="M5 24 L13 11 L17.5 18 L20 14.5 L27 24 Z" className="fill-sand-200" />
      <circle cx="22.5" cy="9" r="2.6" className="fill-ember-500" />
    </svg>
  );
}

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 rounded-lg" aria-label="HikeMate home">
      <LogoMark />
      <span className="font-display text-xl font-semibold text-forest-900 dark:text-sand-50">
        HikeMate
      </span>
    </Link>
  );
}
