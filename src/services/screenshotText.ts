/**
 * US-14: guess a place name from the words in a screenshot.
 *
 * The phone reads the text (Apple's on-device Vision, nothing is
 * uploaded). Here we throw out app clutter like times, likes, and
 * @handles, then rank what's left. The person always picks or types
 * the final name; this only saves typing.
 */

const PLACE_WORDS =
  /\b(restaurant|pizzeria|pizza|cafe|café|coffee|bakery|bar|grill|diner|kitchen|tacos?|sushi|ramen|bbq|museum|gallery|park|beach|pier|zoo|aquarium|garden|gardens|market|mall|theater|theatre|stadium|tower|bridge|trail|lake|falls|hotel|inn|resort|center|centre|plaza|square|island|castle|cathedral|church|library)\b/i;
const ADDRESS = /\b\d{1,5}\s+(?:[NSEW]\.?\s+)?[A-Z][a-z]+(?:\s[A-Z][a-z]+)*\s(?:St|Street|Ave|Avenue|Blvd|Rd|Road|Dr|Drive|Ln|Way|Pl|Ct)\b\.?/;
const URL = /\bhttps?:\/\/[^\s]+|\b(?:www\.)?[a-z0-9-]+\.(?:com|org|net|app|co|us|io)(?:\/[^\s]*)?/i;

/** Lines that are app clutter, not a place name. */
function isClutter(line: string): boolean {
  const t = line.trim();
  if (t.length < 3 || t.length > 60) return true;
  if (/^\d{1,2}:\d{2}/.test(t)) return true; // clock "9:41"
  if (/^[@#]/.test(t)) return true; // @handle, #tag
  if (/^[\d.,kKmM\s%+]+$/.test(t)) return true; // "12.3K", "85%"
  if (/^(follow|following|like|likes|reply|share|save|saved|comment|comments|send|more|see more|see translation|reels?|for you|liked by.*|view all.*|add comment.*|original audio.*)$/i.test(t)) return true;
  if (!/[a-z]/i.test(t)) return true;
  return false;
}

function score(line: string): number {
  const t = line.trim();
  let s = 0;
  if (PLACE_WORDS.test(t)) s += 3;
  if (/^[A-Z0-9'’&]/.test(t)) s += 1;
  const words = t.split(/\s+/);
  const caps = words.filter((w) => /^[A-Z0-9'’&]/.test(w)).length;
  if (words.length <= 6 && caps / words.length >= 0.6) s += 2; // Title Case, short
  if (words.length > 8) s -= 2; // probably a caption sentence
  if (/[.!?]$/.test(t)) s -= 1;
  if (/^(📍|📌)/u.test(t)) s += 3; // pin emoji often marks the place
  return s;
}

export type ScreenshotGuess = {
  /** Best guesses for the name, best first (up to 4) */
  names: string[];
  /** A link if one was in the screenshot */
  url?: string;
  /** A street address if one was in the screenshot */
  address?: string;
};

export function guessFromScreenshot(lines: string[]): ScreenshotGuess {
  const clean = lines.map((l) => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  const urlLine = clean.find((l) => URL.test(l));
  const url = urlLine?.match(URL)?.[0];
  const address = clean.map((l) => l.match(ADDRESS)?.[0]).find(Boolean);

  const seen = new Set<string>();
  const names = clean
    .filter((l) => !isClutter(l) && !URL.test(l) && !ADDRESS.test(l))
    .map((l) => l.replace(/^(📍|📌)\s*/u, ''))
    .filter((l) => {
      const k = l.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .map((l, i) => ({ l, s: score(l), i }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, 4)
    .map((x) => x.l);

  return { names, url: url && !/^https?:/i.test(url) ? `https://${url}` : url, address };
}
