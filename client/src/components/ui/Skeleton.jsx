// Grey placeholder shapes shown while data loads, so the layout does not jump.
export default function Skeleton({ className = '' }) {
  return (
    <div
      aria-hidden="true"
      className={`animate-pulse rounded-xl bg-sand-200/70 dark:bg-forest-800 ${className}`}
    />
  );
}
