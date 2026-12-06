// Shared by <Button> and by links that should look like buttons.
const base =
  'inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60';

const variants = {
  primary:
    'bg-forest-700 text-sand-50 hover:bg-forest-800 dark:bg-forest-400 dark:hover:bg-forest-300 dark:text-forest-950',
  // Dark text on the bright orange keeps 6:1 contrast (white on it would be only 2.7:1).
  accent: 'bg-ember-500 text-forest-950 hover:bg-ember-400',
  secondary:
    'border border-forest-200 bg-white text-forest-800 hover:bg-forest-50 dark:border-forest-700 dark:bg-forest-900 dark:text-sand-100 dark:hover:bg-forest-800',
  ghost: 'text-forest-700 hover:bg-forest-100 dark:text-sand-200 dark:hover:bg-forest-800',
  danger: 'bg-red-600 text-white hover:bg-red-700',
};

const sizes = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

export function buttonClasses(variant = 'primary', size = 'md', extra = '') {
  return `${base} ${variants[variant]} ${sizes[size]} ${extra}`;
}
