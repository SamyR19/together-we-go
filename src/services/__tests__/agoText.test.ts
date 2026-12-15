import { agoText } from '@/services/time';

describe('agoText', () => {
  const now = Date.UTC(2026, 11, 15, 12);
  it('says how long ago in plain words', () => {
    expect(agoText(now - 10_000, now)).toBe('just now');
    expect(agoText(now - 5 * 60000, now)).toBe('5 min ago');
    expect(agoText(now - 3 * 3600000, now)).toBe('3 hr ago');
    expect(agoText(now - 26 * 3600000, now)).toBe('1 day ago');
    expect(agoText(now - 72 * 3600000, now)).toBe('3 days ago');
    expect(agoText(now + 60000, now)).toBe('just now');
  });
});
