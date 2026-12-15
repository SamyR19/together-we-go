import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

/**
 * ARCHIVED TRIPS: trips you've tucked away from Trips home.
 * Archiving only hides the trip on this phone. It stays in your account,
 * you stay in the group, and you can bring it back any time.
 */
const KEY = 'twg.archivedTrips.v1';
let archived: Set<string> | null = null;
const listeners = new Set<(ids: Set<string>) => void>();

async function load(): Promise<Set<string>> {
  if (archived) return archived;
  try {
    const raw = await AsyncStorage.getItem(KEY);
    archived = new Set(raw ? (JSON.parse(raw) as string[]) : []);
  } catch {
    archived = new Set();
  }
  return archived;
}

export async function setArchived(tripId: string, on: boolean) {
  const next = new Set(await load());
  if (on) next.add(tripId);
  else next.delete(tripId);
  archived = next;
  listeners.forEach((l) => l(next));
  await AsyncStorage.setItem(KEY, JSON.stringify([...next])).catch(() => {});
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
