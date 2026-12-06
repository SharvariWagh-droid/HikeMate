import { todayLocalISO } from './format.js';

export const NOTES_LIMIT = 1000;
const MAX_MINUTES = 60 * 24 * 7; // the API accepts up to one week

// Form state <-> API body. The form keeps text values (inputs give strings).
export function hikeToForm(hike) {
  if (!hike) return { completedOn: todayLocalISO(), rating: 0, hours: '', minutes: '', notes: '' };
  const total = hike.durationMin ?? 0;
  return {
    completedOn: hike.completedOn.slice(0, 10),
    rating: hike.rating ?? 0,
    hours: total ? String(Math.floor(total / 60)) : '',
    minutes: total ? String(total % 60) : '',
    notes: hike.notes ?? '',
  };
}

// The same rules the API enforces, checked first so the user gets instant feedback.
export function validateHikeForm(form) {
  const errors = {};
  if (!form.completedOn) {
    errors.completedOn = 'Choose the date of your hike.';
  } else if (form.completedOn > todayLocalISO()) {
    errors.completedOn = 'The date cannot be in the future.';
  } else if (form.completedOn < '1950-01-01') {
    errors.completedOn = 'Please choose a date after 1950.';
  }

  const hours = form.hours === '' ? 0 : Number(form.hours);
  const minutes = form.minutes === '' ? 0 : Number(form.minutes);
  if (
    !Number.isInteger(hours) ||
    hours < 0 ||
    !Number.isInteger(minutes) ||
    minutes < 0 ||
    minutes > 59
  ) {
    errors.duration = 'Use whole hours and 0–59 minutes.';
  } else if (hours * 60 + minutes > MAX_MINUTES) {
    errors.duration = 'That is longer than a week. Please check the duration.';
  }

  if (form.notes.length > NOTES_LIMIT) errors.notes = `Keep notes under ${NOTES_LIMIT} characters.`;
  return errors;
}

// A new hike leaves out empty optional fields. An edit sends them as null, which tells
// the API to remove a rating or duration the user cleared.
export function formToHikeBody(form, { editing = false } = {}) {
  const durationMin = (Number(form.hours) || 0) * 60 + (Number(form.minutes) || 0);
  const empty = editing ? null : undefined;
  const body = {
    completedOn: form.completedOn,
    rating: form.rating || empty,
    durationMin: durationMin || empty,
    notes: form.notes.trim(),
  };
  // Drop undefined keys so the create body stays minimal.
  return Object.fromEntries(Object.entries(body).filter(([, value]) => value !== undefined));
}
