import { useId } from 'react';

export const controlClasses =
  'w-full rounded-xl border border-forest-200 bg-white px-3.5 py-2.5 text-sm text-forest-950 placeholder:text-forest-400 transition-colors focus:border-forest-500 dark:border-forest-700 dark:bg-forest-900 dark:text-sand-50 aria-[invalid=true]:border-red-500';

// A labelled form control with an optional hint and error message, wired up for
// screen readers (aria-describedby / aria-invalid). `as` picks input, textarea or select.
export default function Field({
  label,
  hint,
  error,
  as: Control = 'input',
  className = '',
  children,
  ...props
}) {
  const id = useId();
  const describedBy =
    [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ') || undefined;
  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-forest-800 dark:text-sand-200"
      >
        {label}
      </label>
      <Control
        id={id}
        className={controlClasses}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
        {...props}
      >
        {children}
      </Control>
      {hint && !error && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-forest-600 dark:text-sand-300">
          {hint}
        </p>
      )}
      {error && (
        <p
          id={`${id}-error`}
          className="mt-1 text-xs font-medium text-red-600 dark:text-red-400"
          role="alert"
        >
          {error}
        </p>
      )}
    </div>
  );
}
