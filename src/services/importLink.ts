import type { PlaceCategory, SourceType } from '@/domain/types';

/**
 * IMPORT SERVICE
 * Turns a shared link (TikTok, Instagram, YouTube, Google/Apple Maps)
 * into a draft place. The user always confirms or edits the name
 * before it's saved. We never scrape private data.
 */

export type ImportDraft = {
  url: string;
  sourceType: SourceType;
  /** Our best guess at the place name (may be empty) */
  suggestedName: string;
  sourceLabel: string;
};

const SOURCES: { type: SourceType; label: string; hosts: RegExp }[] = [
  { type: 'tiktok', label: 'TikTok', hosts: /(^|\.)tiktok\.com$/ },
  { type: 'instagram', label: 'Instagram', hosts: /(^|\.)instagram\.com$/ },
  { type: 'youtube', label: 'YouTube', hosts: /(^|\.)(youtube\.com|youtu\.be)$/ },
  { type: 'maps', label: 'Maps', hosts: /(^|\.)(maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl|maps\.apple\.com)$/ },
];

/** Finds the first web link inside any text (shared text often has extra words). */
export function extractUrl(text: string): string | null {
  const match = text.match(/https?:\/\/[^\s<>"']+/i);
  return match ? match[0].replace(/[).,!?]+$/, '') : null;
}

export function parseSharedLink(text: string): ImportDraft | { error: string } {
  const url = extractUrl(text.trim());
  if (!url) return { error: 'That doesn\'t look like a link. It should start with "https://".' };

  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return { error: 'That link looks broken. Try copying it again.' };
  }
  const host = parsed.hostname.toLowerCase();
  const isGoogleMapsPath = /(^|\.)google\.[a-z.]+$/.test(host) && parsed.pathname.startsWith('/maps');
  const source = isGoogleMapsPath
    ? SOURCES.find((s) => s.type === 'maps')!
    : SOURCES.find((s) => s.hosts.test(host));

  return {
    url,
    sourceType: source?.type ?? 'link',
    sourceLabel: source?.label ?? host.replace(/^www\./, ''),
    suggestedName: guessName(parsed),
  };
}

/** Pulls a name out of map links like ".../place/Art+Institute+of+Chicago/..." or "?q=Navy+Pier". */
function guessName(url: URL): string {
  const q = url.searchParams.get('q') ?? url.searchParams.get('query');
  if (q) return tidy(q);
  const place = url.pathname.match(/\/place\/([^/]+)/);
  if (place) return tidy(place[1]);
  return '';
}

function tidy(raw: string): string {
  let text = raw;
  try {
    text = decodeURIComponent(raw);
  } catch {
    // keep the raw text if it can't be decoded
  }
  return text.replace(/\+/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 120);
}

/** Simple guess at the category from words in the name. The user can change it. */
export function guessCategory(name: string): PlaceCategory {
  const n = name.toLowerCase();
  if (/(museum|gallery|institute)/.test(n)) return 'museum';
  if (/(cafe|café|coffee|bakery|tea)/.test(n)) return 'cafe';
  if (/(bar|pub|club|lounge|brewery)/.test(n)) return 'nightlife';
  if (/(park|beach|trail|lake|garden|kayak|hike)/.test(n)) return 'outdoors';
  if (/(hotel|hostel|inn|airbnb)/.test(n)) return 'stay';
  if (/(mall|market|shop|store)/.test(n)) return 'shopping';
  if (/(pizza|burger|taco|grill|kitchen|restaurant|diner|sushi|bbq|food)/.test(n)) return 'food';
  return 'attraction';
}
