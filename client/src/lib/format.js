const numberFormat = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 1 });

export const formatKm = (km) => `${numberFormat.format(km)} km`;
export const formatMeters = (m) => `${numberFormat.format(Math.round(m))} m`;

export function formatHours(hours) {
  if (hours < 1) return `${Math.round(hours * 60)} min`;
  return `${numberFormat.format(hours)} h`;
}

// Day hikes show walking hours; multi-day treks show the usual number of days.
export function formatDuration({ durationHours, days }) {
  return days ? `${days} days` : formatHours(durationHours);
}

export function formatMinutes(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (!h) return `${m} min`;
  return m ? `${h} h ${m} min` : `${h} h`;
}

// Dates from the API are calendar days stored at midnight UTC, so we format them in UTC
// to show the same day the user picked, whatever their timezone.
export function formatDate(value, options = { day: 'numeric', month: 'short', year: 'numeric' }) {
  return new Intl.DateTimeFormat('en-IN', { ...options, timeZone: 'UTC' }).format(new Date(value));
}

// "2026-12-06" in the user's local timezone, for <input type="date"> defaults and limits.
export function todayLocalISO() {
  const now = new Date();
  const offset = now.getTimezoneOffset() * 60_000;
  return new Date(now.getTime() - offset).toISOString().slice(0, 10);
}
