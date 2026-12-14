/**
 * INPUT VALIDATION
 * Every form uses these. Each returns an error message in plain words,
 * or null if the input is fine. The database has matching rules, so
 * bad data is blocked twice.
 */

export function validateTripTitle(title: string): string | null {
  const t = title.trim();
  if (t.length === 0) return 'Give your trip a name.';
  if (t.length > 80) return 'Trip names can be up to 80 characters.';
  return null;
}

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function isRealDate(value: string): boolean {
  if (!DATE_RE.test(value)) return false;
  const d = new Date(`${value}T12:00:00`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

export function validateDates(start: string, end: string): { start?: string; end?: string } {
  const errors: { start?: string; end?: string } = {};
  if (!isRealDate(start)) errors.start = 'Use the format YYYY-MM-DD, like 2027-03-12.';
  if (!isRealDate(end)) errors.end = 'Use the format YYYY-MM-DD, like 2027-03-14.';
  if (!errors.start && !errors.end) {
    if (end < start) errors.end = "The trip can't end before it starts.";
    const days = (new Date(end).getTime() - new Date(start).getTime()) / 86400000;
    if (days > 30) errors.end = 'Trips can be up to 30 days long.';
  }
  return errors;
}

export function normalizeJoinCode(code: string): string {
  return code.replace(/[^a-z0-9]/gi, '').toUpperCase();
}

export function validateJoinCode(code: string): string | null {
  const c = normalizeJoinCode(code);
  if (c.length !== 6) return 'Join codes are 6 letters and numbers.';
  return null;
}

/** Turns "$12.50" or "12.5" into 12.5. Returns null if it isn't valid money. */
export function parseMoney(text: string): number | null {
  const cleaned = text.replace(/[$,\s]/g, '');
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function validateAmount(text: string): string | null {
  const n = parseMoney(text);
  if (n === null) return 'Enter an amount like 24.50.';
  if (n <= 0) return 'The amount has to be more than $0.';
  if (n > 100000) return 'That amount is too large.';
  return null;
}

export function validateMessage(body: string): string | null {
  const b = body.trim();
  if (b.length === 0) return 'Type a message first.';
  if (b.length > 1000) return 'Messages can be up to 1,000 characters.';
  return null;
}

export function validatePlaceName(name: string): string | null {
  const n = name.trim();
  if (n.length === 0) return 'Give this place a name.';
  if (n.length > 120) return 'Names can be up to 120 characters.';
  return null;
}

export function validateBudget(min: number, max: number): string | null {
  if (min < 0 || max < 0) return "Budgets can't be negative.";
  if (min > max) return 'The lowest amount should be less than the highest.';
  if (max > 5000) return 'Keep the daily budget under $5,000.';
  return null;
}

/** A first name for your account (shown to friends in your trips). */
export function validateName(name: string): string | null {
  const t = name.trim();
  if (t.length === 0) return 'Add your first name so friends know who you are.';
  if (t.length > 30) return 'Keep it under 30 characters.';
  return null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateEmail(email: string): string | null {
  const t = email.trim();
  if (t.length === 0) return 'Enter your email.';
  if (!EMAIL_RE.test(t)) return 'That doesn\'t look like an email. Check for a typo, like "name@school.org".';
  return null;
}

/** At least 8 characters, with at least one letter and one number. */
export function validatePassword(password: string): string | null {
  if (password.length < 8) return 'Use at least 8 characters.';
  if (password.length > 72) return 'Use 72 characters or fewer.';
  if (!/[A-Za-z]/.test(password) || !/\d/.test(password)) return 'Mix in at least one letter and one number.';
  return null;
}
