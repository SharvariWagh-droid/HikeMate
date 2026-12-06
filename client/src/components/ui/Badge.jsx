const tones = {
  neutral: 'bg-sand-100 text-sand-900 dark:bg-forest-800 dark:text-sand-200',
  green: 'bg-forest-100 text-forest-800 dark:bg-forest-800 dark:text-forest-200',
  amber: 'bg-amber-100 text-amber-900 dark:bg-amber-900/40 dark:text-amber-200',
  red: 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200',
  ember: 'bg-ember-100 text-ember-700 dark:bg-ember-700/30 dark:text-ember-100',
};

export default function Badge({ tone = 'neutral', className = '', children }) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
