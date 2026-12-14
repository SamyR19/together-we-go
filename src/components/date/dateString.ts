/**
 * Our trip dates are plain strings like "2027-03-12" (no time zone).
 * These two helpers turn them into a Date on the phone's own calendar
 * and back, so a date never slips by a day because of time zones.
 */
export function toLocalDate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number);
  return y && m && d ? new Date(y, m - 1, d) : new Date();
}

export function toDateString(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
