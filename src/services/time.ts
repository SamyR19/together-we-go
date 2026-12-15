/** Small date/time helpers. We keep times as local ISO strings without a time zone. */

export function toMs(iso: string): number {
  return new Date(iso).getTime();
}

export function fromMs(ms: number): string {
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:00`;
}

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** "2 PM", "2:30 PM" */
export function formatTime(iso: string): string {
  const d = new Date(iso);
  const h = d.getHours();
  const m = d.getMinutes();
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

/** "Sat, Mar 13" */
export function formatDay(isoOrDate: string): string {
  const d = new Date(isoOrDate.length === 10 ? `${isoOrDate}T12:00:00` : isoOrDate);
  return `${DAYS[d.getDay()]}, ${MONTHS[d.getMonth()]} ${d.getDate()}`;
}

/** "Sat 11 AM to 6 PM" */
export function formatWindow(start: string, end: string): string {
  const d = new Date(start);
  return `${DAYS[d.getDay()]} ${formatTime(start)} to ${formatTime(end)}`;
}

/** "Mar 12 to 14" or "Mar 30 to Apr 2" */
export function formatDateRange(startDate: string, endDate: string): string {
  const a = new Date(`${startDate}T12:00:00`);
  const b = new Date(`${endDate}T12:00:00`);
  if (a.getMonth() === b.getMonth()) {
    return `${MONTHS[a.getMonth()]} ${a.getDate()} to ${b.getDate()}`;
  }
  return `${MONTHS[a.getMonth()]} ${a.getDate()} to ${MONTHS[b.getMonth()]} ${b.getDate()}`;
}

export function dayKey(iso: string): string {
  return iso.slice(0, 10);
}

/** Every date from start to end, as YYYY-MM-DD. */
export function daysBetween(startDate: string, endDate: string): string[] {
  const out: string[] = [];
  const d = new Date(`${startDate}T12:00:00`);
  const end = new Date(`${endDate}T12:00:00`);
  while (d <= end && out.length < 60) {
    out.push(fromMs(d.getTime()).slice(0, 10));
    d.setDate(d.getDate() + 1);
  }
  return out;
}

export function minutesBetween(start: string, end: string): number {
  return Math.round((toMs(end) - toMs(start)) / 60000);
}

/** "just now", "5 min ago", "3 hr ago", "2 days ago". For "last updated" notes. */
export function agoText(ms: number, now = Date.now()): string {
  const min = Math.max(0, Math.round((now - ms) / 60000));
  if (min < 1) return 'just now';
  if (min < 60) return `${min} min ago`;
  const hr = Math.round(min / 60);
  if (hr < 24) return `${hr} hr ago`;
  const days = Math.round(hr / 24);
  return `${days} day${days > 1 ? 's' : ''} ago`;
}
