import { AlertTriangle, RotateCw } from 'lucide-react';
import Button from './Button.jsx';

// Shown when a list has nothing in it yet; `action` is usually a button or link.
export function EmptyState({ icon: Icon, title, message, action }) {
  return (
    <div className="flex flex-col items-center rounded-2xl border border-dashed border-sand-300 px-6 py-12 text-center dark:border-forest-700">
      {Icon && <Icon className="mb-3 h-10 w-10 text-forest-400" aria-hidden="true" />}
      <h3 className="text-lg font-semibold">{title}</h3>
      {message && (
        <p className="mt-1 max-w-md text-sm text-forest-700 dark:text-sand-300">{message}</p>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

// Shown when a request fails. `onRetry` re-runs the query.
export function ErrorState({ title = 'Something went wrong', error, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center rounded-2xl border border-red-200 bg-red-50 px-6 py-10 text-center dark:border-red-900/60 dark:bg-red-950/30"
    >
      <AlertTriangle className="mb-3 h-8 w-8 text-red-600" aria-hidden="true" />
      <h3 className="font-semibold text-red-900 dark:text-red-200">{title}</h3>
      {error?.message && (
        <p className="mt-1 text-sm text-red-800 dark:text-red-300">{error.message}</p>
      )}
      {onRetry && (
        <Button variant="secondary" size="sm" className="mt-4" onClick={onRetry}>
          <RotateCw className="h-4 w-4" aria-hidden="true" /> Try again
        </Button>
      )}
    </div>
  );
}
