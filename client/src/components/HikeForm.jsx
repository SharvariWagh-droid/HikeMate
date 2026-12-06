import { useState } from 'react';
import Button from './ui/Button.jsx';
import Field from './ui/Field.jsx';
import StarInput from './StarInput.jsx';
import { NOTES_LIMIT, formToHikeBody, hikeToForm, validateHikeForm } from '../lib/hikeForm.js';
import { todayLocalISO } from '../lib/format.js';

// Used both to log a new hike and to edit one. `onSubmit` receives the API body and
// returns a promise; server errors are shown by the caller (toast).
export default function HikeForm({ hike, submitLabel, onSubmit, onCancel }) {
  const [form, setForm] = useState(() => hikeToForm(hike));
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    const found = validateHikeForm(form);
    setErrors(found);
    if (Object.keys(found).length) return;
    setBusy(true);
    try {
      await onSubmit(formToHikeBody(form, { editing: Boolean(hike) }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <Field
        label="Date completed"
        type="date"
        max={todayLocalISO()}
        value={form.completedOn}
        onChange={set('completedOn')}
        error={errors.completedOn}
      />
      <div>
        <StarInput
          label="How was it? (optional)"
          value={form.rating}
          onChange={(rating) => setForm((f) => ({ ...f, rating }))}
        />
        {form.rating > 0 && (
          <button
            type="button"
            onClick={() => setForm((f) => ({ ...f, rating: 0 }))}
            className="mt-1 text-xs text-forest-600 underline dark:text-sand-400"
          >
            Clear rating
          </button>
        )}
      </div>
      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-forest-800 dark:text-sand-200">
          Time taken (optional)
        </legend>
        <div className="grid grid-cols-2 gap-3">
          <Field
            label="Hours"
            type="number"
            min="0"
            inputMode="numeric"
            value={form.hours}
            onChange={set('hours')}
          />
          <Field
            label="Minutes"
            type="number"
            min="0"
            max="59"
            inputMode="numeric"
            value={form.minutes}
            onChange={set('minutes')}
          />
        </div>
        {errors.duration && (
          <p className="mt-1 text-xs font-medium text-red-600 dark:text-red-400" role="alert">
            {errors.duration}
          </p>
        )}
      </fieldset>
      <Field
        as="textarea"
        rows={3}
        label="Notes (optional)"
        placeholder="Weather, company, what you would do differently…"
        hint={`${form.notes.length}/${NOTES_LIMIT}`}
        value={form.notes}
        onChange={set('notes')}
        error={errors.notes}
      />
      <div className="flex justify-end gap-3 pt-2">
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={busy}>
            Cancel
          </Button>
        )}
        <Button type="submit" loading={busy}>
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}
