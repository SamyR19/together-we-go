import AsyncStorage from '@react-native-async-storage/async-storage';

import { supabase } from '@/lib/supabase';

/**
 * SHARED COVER PHOTOS.
 *
 * When the organizer picks a cover photo, we upload it to a private
 * storage "bucket" in a folder named after the trip. The trip remembers the
 * file's path (trips.cover_photo_path), so everyone in the trip sees it.
 *
 * The bucket is private, so to show the photo we ask for a "signed link"
 * that works for 7 days. We save that link on the phone and reuse it. That
 * way the picture loader can find the photo in its own cache, even offline.
 */

const BUCKET = 'trip-covers';
const LINK_DAYS = 7;
const linkKey = (path: string) => `twg.coverLink.v1.${path}`;

/** Where a new cover goes: "<trip id>/cover-<time>.jpg". */
export function coverPath(tripId: string, now = Date.now()): string {
  return `${tripId}/cover-${now}.jpg`;
}

/** Turns base64 text (what the photo picker gives us) into raw bytes. */
export function base64ToBytes(b64: string): Uint8Array {
  const clean = b64.replace(/^data:[^,]+,/, '').replace(/\s/g, '');
  const text = globalThis.atob(clean);
  const bytes = new Uint8Array(text.length);
  for (let i = 0; i < text.length; i++) bytes[i] = text.charCodeAt(i);
  return bytes;
}

/**
 * Upload a cover and make it the trip's cover. Organizers only (the
 * database checks this too). Removes the old cover file afterward.
 */
export async function uploadTripCover(tripId: string, base64: string, oldPath?: string): Promise<{ path?: string; error?: string }> {
  const bytes = base64ToBytes(base64);
  if (bytes.length > 5 * 1024 * 1024) return { error: 'That photo is too big. Pick one under 5 MB.' };
  const path = coverPath(tripId);
  const up = await supabase.storage.from(BUCKET).upload(path, bytes, { contentType: 'image/jpeg', upsert: false });
  if (up.error) return { error: friendly(up.error.message) };
  const saved = await supabase.from('trips').update({ cover_photo_path: path }).eq('id', tripId);
  if (saved.error) {
    void supabase.storage.from(BUCKET).remove([path]);
    return { error: friendly(saved.error.message) };
  }
  if (oldPath) void supabase.storage.from(BUCKET).remove([oldPath]);
  return { path };
}

/** Go back to the destination photo for everyone. */
export async function clearTripCover(tripId: string, oldPath?: string): Promise<{ error?: string }> {
  const saved = await supabase.from('trips').update({ cover_photo_path: null }).eq('id', tripId);
  if (saved.error) return { error: friendly(saved.error.message) };
  if (oldPath) void supabase.storage.from(BUCKET).remove([oldPath]);
  return {};
}

/** A link that shows the cover. Reuses a saved link while it still works. */
export async function coverLink(path: string): Promise<string | null> {
  try {
    const raw = await AsyncStorage.getItem(linkKey(path));
    if (raw) {
      const saved = JSON.parse(raw) as { url: string; until: number };
      // Keep using it until one day before it runs out.
      if (saved.until - Date.now() > 86400000) return saved.url;
    }
  } catch {
    // A broken saved link just means we ask again.
  }
  try {
    const { data, error } = await supabase.storage.from(BUCKET).createSignedUrl(path, LINK_DAYS * 86400);
    if (error || !data?.signedUrl) return null;
    const until = Date.now() + LINK_DAYS * 86400000;
    await AsyncStorage.setItem(linkKey(path), JSON.stringify({ url: data.signedUrl, until })).catch(() => {});
    return data.signedUrl;
  } catch {
    return null; // offline and never seen before: show the destination photo
  }
}

function friendly(message: string): string {
  if (/row-level security|unauthorized|permission/i.test(message)) return 'Only the organizer can change the cover photo.';
  if (/network|fetch/i.test(message)) return "You're offline. Try again when you're connected.";
  if (/size|too large|exceeded/i.test(message)) return 'That photo is too big. Pick one under 5 MB.';
  return message;
}
