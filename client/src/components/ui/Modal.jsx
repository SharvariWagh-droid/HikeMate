import { useEffect, useId, useRef } from 'react';
import { X } from 'lucide-react';

// Built on the native <dialog> element: the browser traps focus inside it, closes it on
// Escape and returns focus to the button that opened it.
export default function Modal({ open, onClose, title, children }) {
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      // A click on the dark backdrop lands on the <dialog> itself: treat it as "close".
      onClick={(e) => e.target === ref.current && onClose()}
      className="w-[min(32rem,calc(100%-2rem))] rounded-2xl border border-sand-200 bg-white p-0 text-forest-950 shadow-lift backdrop:bg-forest-950/60 dark:border-forest-700 dark:bg-forest-900 dark:text-sand-100"
    >
      {open && (
        <div className="p-6">
          <div className="flex items-start justify-between gap-4">
            <h2 id={titleId} className="text-xl font-semibold">
              {title}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="rounded-full p-1 text-forest-600 hover:bg-sand-100 dark:text-sand-300 dark:hover:bg-forest-800"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="mt-4">{children}</div>
        </div>
      )}
    </dialog>
  );
}
