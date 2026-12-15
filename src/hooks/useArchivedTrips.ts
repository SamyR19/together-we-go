import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

import { supabase } from '@/lib/supabase';

/**
 * ARCHIVED TRIPS: trips you've tucked away from Trips home.
 *
 * Archiving is saved on YOUR membership in the database (the archived_at
 * column), so it follows you to any phone. It only hides the trip for you:
 * you stay in the group, friends still see it, and you can bring it back.
 * A copy is kept on the phone so the list shows instantly.
 */
const KEY = 'twg.archivedTrips.v1';
let archived: Set<string> | null = null;
let syncedFor: string | null = null;
const listeners = new Set<(ids: Set<string>) => void>();

function publish(next: Set<string>) {
  archived = next;
  listeners.forEach((l) => l(next));
  void AsyncStorage.setItem(KEY, JSON.stringify([...next])).catch(() => {});
}

async function load(): Promise<Set<string>> {
  if (!archived) {
    try {
      const raw = await AsyncStorage.getItem(KEY);
      archived = new Set(raw ? (JSON.parse(raw) as string[]) : []);
    } catch {
      archived = new Set();
    }
  }
  // Once per signed-in person, get the real list from the database.
  const { data: auth } = await supabase.auth.getSession();
  const userId = auth.session?.user.id;
  if (userId && syncedFor !== userId) {
    const { data, error } = await supabase.from('trip_members').select('trip_id, archived_at').eq('user_id', userId).eq('join_status', 'joined');
    if (!error && data) {
      syncedFor = userId;
      publish(new Set(data.filter((r) => r.archived_at).map((r) => r.trip_id)));
    }
  }
  return archived;
}

/** Archive or bring back a trip. Shows right away, then saves to your account. */
export async function setArchived(tripId: string, on: boolean): Promise<{ error?: string }> {
  const before = new Set(await load());
  const next = new Set(before);
  if (on) next.add(tripId);
  else next.delete(tripId);
  publish(next);

  const { data: auth } = await supabase.auth.getSession();
  const userId = auth.session?.user.id;
  if (!userId) return {};
  const { error } = await supabase
    .from('trip_members')
    .update({ archived_at: on ? new Date().toISOString() : null })
    .eq('trip_id', tripId)
    .eq('user_id', userId);
  if (error) {
    publish(before); // undo on screen if it didn't save
    return { error: "That didn't save. Check your internet and try again." };
  }
  return {};
}

export function useArchivedTrips(): Set<string> {
  const [ids, setIds] = useState<Set<string>>(archived ?? new Set());
  useEffect(() => {
    void load().then(setIds);
    listeners.add(setIds);
    return () => {
      listeners.delete(setIds);
    };
  }, []);
  return ids;
}
