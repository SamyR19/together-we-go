import AsyncStorage from '@react-native-async-storage/async-storage';

/**
 * DESTINATION PHOTOS for trip cards.
 *
 * We ask Wikipedia for the main photo of the trip's place (for "Chicago, IL"
 * that's a Chicago photo, for "Paris" it's the Eiffel Tower). It's free, needs
 * no API key, and the photos come from Wikimedia Commons with an open license,
 * so we show who took each one. Answers are saved on the phone for 30 days.
 *
 * If there's no photo (no internet, a made-up place), the card falls back to
 * its color gradient and cover icon.
 */

export type DestinationPhoto = {
  uri: string;
  /** "Photo: Jane Doe · CC BY-SA 4.0" */
  credit?: string;
  /** Wikipedia page the photo came from */
  page?: string;
  /** True when it's a picture you chose on this phone */
  custom?: boolean;
};

const API = 'https://en.wikipedia.org/w/api.php';
const HEADERS = { 'Api-User-Agent': 'TogetherWeGo/1.0 (FBLA student project)' };
const CACHE_DAYS = 30;
const cacheKey = (q: string) => `twg.photo.v2.${q}`;
const customKey = (tripId: string) => `twg.cover.custom.v1.${tripId}`;

const US_STATES = new Set(
  'AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY DC'.split(' '),
);

/**
 * Turns what people type into a good search: "Chicago, IL" → "Chicago",
 * "NYC" → "New York City", "  paris france " → "paris france".
 */
export function photoQuery(destination: string): string {
  let q = destination.trim().replace(/\s+/g, ' ');
  const parts = q.split(',').map((p) => p.trim()).filter(Boolean);
  if (parts.length > 1 && US_STATES.has(parts[parts.length - 1].toUpperCase())) parts.pop();
  q = parts.join(', ');
  const nick: Record<string, string> = { nyc: 'New York City', 'new york': 'New York City', la: 'Los Angeles', sf: 'San Francisco', dc: 'Washington, D.C.' };
  return nick[q.toLowerCase()] ?? q;
}

/** Removes HTML tags from Wikimedia's credit text. */
export function plainText(html: string | undefined): string | undefined {
  if (!html) return undefined;
  const text = html
    .replace(/<[^>]*>/g, '')
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
  return text.length > 0 ? text.slice(0, 60) : undefined;
}

type SearchAnswer = {
  query?: { pages?: { title: string; pageimage?: string; thumbnail?: { source: string } }[] };
};
type InfoAnswer = {
  query?: { pages?: { imageinfo?: { extmetadata?: Record<string, { value?: string }> }[] }[] };
};

async function fetchPhoto(query: string): Promise<DestinationPhoto | null> {
  const search = new URLSearchParams({
    action: 'query',
    format: 'json',
    formatversion: '2',
    origin: '*',
    redirects: '1',
    generator: 'search',
    gsrsearch: query,
    gsrlimit: '1',
    prop: 'pageimages',
    piprop: 'thumbnail|name',
    pithumbsize: '1000',
  });
  const res = await fetch(`${API}?${search}`, { headers: HEADERS });
  if (!res.ok) return null;
  const page = ((await res.json()) as SearchAnswer).query?.pages?.[0];
  const uri = page?.thumbnail?.source;
  if (!page || !uri) return null;

  // Who took it, and the license (best effort).
  let credit: string | undefined;
  if (page.pageimage) {
    try {
      const info = new URLSearchParams({
        action: 'query',
        format: 'json',
        formatversion: '2',
        origin: '*',
        titles: `File:${page.pageimage}`,
        prop: 'imageinfo',
        iiprop: 'extmetadata',
      });
      const r = await fetch(`${API}?${info}`, { headers: HEADERS });
      const meta = ((await r.json()) as InfoAnswer).query?.pages?.[0]?.imageinfo?.[0]?.extmetadata;
      const rawArtist = plainText(meta?.Artist?.value);
      // Some photos are edits of other files; their "artist" is just a file name.
      const artist = rawArtist && !/File:|^https?:/i.test(rawArtist) ? rawArtist : undefined;
      const license = plainText(meta?.LicenseShortName?.value);
      credit = [artist ? `Photo: ${artist}` : 'Photo: Wikimedia Commons', license].filter(Boolean).join(' · ');
    } catch {
      credit = 'Photo: Wikimedia Commons';
    }
  }
  return { uri, credit, page: `https://en.wikipedia.org/wiki/${encodeURIComponent(page.title.replace(/ /g, '_'))}` };
}

/** The photo for a place, from the phone's cache or Wikipedia. Never throws. */
export async function destinationPhoto(destination: string): Promise<DestinationPhoto | null> {
  const query = photoQuery(destination);
  if (query.length < 2) return null;
  const key = cacheKey(query.toLowerCase());
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw) {
      const saved = JSON.parse(raw) as { photo: DestinationPhoto | null; at: number };
      if (Date.now() - saved.at < CACHE_DAYS * 86400000) return saved.photo;
    }
  } catch {
    // A broken cache entry just means we ask again.
  }
  try {
    const photo = await fetchPhoto(query);
    await AsyncStorage.setItem(key, JSON.stringify({ photo, at: Date.now() })).catch(() => {});
    return photo;
  } catch {
    return null; // offline: show the gradient, try again next time
  }
}

/** A cover picture you chose for one trip (saved on this phone). */
export async function customCover(tripId: string): Promise<DestinationPhoto | null> {
  try {
    const uri = await AsyncStorage.getItem(customKey(tripId));
    return uri ? { uri, custom: true } : null;
  } catch {
    return null;
  }
}

export async function setCustomCover(tripId: string, uri: string | null): Promise<void> {
  if (uri) await AsyncStorage.setItem(customKey(tripId), uri);
  else await AsyncStorage.removeItem(customKey(tripId));
}
