import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNetworkState } from 'expo-network';
import { Alert, AppState as PhoneState } from 'react-native';

import { loadCloudState } from '@/cloud/load';
import { joinTripByCode, newJoinCode, pushAction, saveProfile } from '@/cloud/sync';
import { friendlyError, isOffline } from '@/services/errors';
import type { AppState, Trip } from '@/domain/types';
import { supabase } from '@/lib/supabase';

import { useAuth } from './auth';
import { reducer, type Action } from './reducer';

/**
 * THE DATA STORE: one place every screen reads trips from.
 *
 * Changes show up instantly on this phone, then get saved to Supabase.
 * Other phones in the trip get them live (Supabase Realtime), and a copy
 * is kept on the phone so trips still show on slow internet.
 * Signed out, the store is empty and the app shows Sign in.
 */
const COVERS_KEY = 'together-we-go/covers/v1';
const syncedKey = (userId: string) => `together-we-go/lastSynced/v1/${userId}`;
const cloudKey = (userId: string) => `together-we-go/cloud/v1/${userId}`;

/** Tables that, when someone else changes them, should refresh this phone. */
const LIVE_TABLES = ['messages', 'votes', 'poll_options', 'saved_places', 'itinerary_items', 'expenses', 'trip_updates', 'polls'] as const;

type Store = {
  state: AppState;
  dispatch: (action: Action) => void;
  ready: boolean;
  /** True while changes are still being saved. */
  saving: boolean;
  /** The last problem reaching the database, if any. */
  syncProblem?: string;
  /** Download the latest from the database. */
  refresh: () => Promise<void>;
  /** True with no internet. You can look at everything, but changes are paused. */
  offline: boolean;
  /** When this phone last downloaded the latest (ms), so offline screens can say how fresh it is. */
  lastSyncedAt?: number;
  /** Join with a code. Returns the trip id or an error to show. */
  joinWithCode: (code: string) => Promise<{ tripId?: string; error?: string }>;
  /** Organizer only: a new join code. The old one stops working. */
  makeNewJoinCode: (tripId: string) => Promise<{ code?: string; error?: string }>;
  /** "Set up your profile": your name and avatar color. */
  saveMyProfile: (p: { name: string; color: string }) => Promise<{ error?: string; colorSaved: boolean }>;
};

const StoreContext = createContext<Store | null>(null);

/** Gives each signed-in person their own store. Signed out: an empty one. */
export function StoreProvider({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  if (loading) return <StoreContext.Provider value={LOADING}>{children}</StoreContext.Provider>;
  const userId = session?.user.id;
  if (!userId) return <StoreContext.Provider value={SIGNED_OUT}>{children}</StoreContext.Provider>;
  // A new "key" gives each person a fresh, separate store.
  return (
    <ModeStore key={userId} userId={userId}>
      {children}
    </ModeStore>
  );
}

const noop = async () => {};
const LOADING: Store = {
  state: { meId: '', onboarded: false, people: {}, trips: [] },
  dispatch: () => {},
  ready: false,
  saving: false,
  refresh: noop,
  offline: false,
  joinWithCode: async () => ({ error: 'Still loading. Try again in a second.' }),
  makeNewJoinCode: async () => ({ error: 'Still loading. Try again in a second.' }),
  saveMyProfile: async () => ({ error: 'Still loading. Try again in a second.', colorSaved: false }),
};
/** Signed out: nothing to show, so the app sends you to Sign in. */
const SIGNED_OUT: Store = { ...LOADING, ready: true, joinWithCode: async () => ({ error: 'Sign in first.' }) };

function ModeStore({ userId, children }: { userId: string; children: ReactNode }) {
  const key = cloudKey(userId);
  const [state, setState] = useState<AppState>(() => ({ meId: userId, onboarded: true, people: {}, trips: [] }));
  const [ready, setReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncProblem, setSyncProblem] = useState<string>();
  const stateRef = useRef(state);
  const loaded = useRef(false);
  const queue = useRef<Promise<void>>(Promise.resolve());
  const pending = useRef(0);
  const covers = useRef<Record<string, string>>({});
  const refreshTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const offline = isOffline(useNetworkState());
  const offlineRef = useRef(offline);
  useEffect(() => {
    offlineRef.current = offline;
  }, [offline]);
  const [lastSyncedAt, setLastSyncedAt] = useState<number>();

  const commit = useCallback((next: AppState) => {
    stateRef.current = next;
    setState(next);
  }, []);

  // Download the latest (account mode). Skipped while our own changes are still saving,
  // so a half-saved change never disappears from the screen.
  const refresh = useCallback(async () => {
    if (pending.current > 0) return;
    try {
      const fresh = await loadCloudState(supabase, userId, covers.current);
      if (pending.current === 0) commit(fresh);
      setSyncProblem(undefined);
      const now = Date.now();
      setLastSyncedAt(now);
      void AsyncStorage.setItem(syncedKey(userId), String(now));
    } catch (e) {
      setSyncProblem(friendlyError(e instanceof Error ? e.message : 'Network request failed'));
    }
  }, [userId, commit]);

  const refreshSoon = useCallback(() => {
    clearTimeout(refreshTimer.current);
    refreshTimer.current = setTimeout(() => void refresh(), 350);
  }, [refresh]);

  // Load what's saved on the phone first (instant, works offline), then the latest from the database.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const [raw, rawCovers, rawSynced] = await Promise.all([AsyncStorage.getItem(key), AsyncStorage.getItem(COVERS_KEY), AsyncStorage.getItem(syncedKey(userId))]);
        if (rawSynced && !cancelled) setLastSyncedAt(Number(rawSynced) || undefined);
        if (rawCovers) covers.current = JSON.parse(rawCovers) as Record<string, string>;
        if (raw && !cancelled) commit(reducer(stateRef.current, { type: 'hydrate', state: JSON.parse(raw) as AppState }));
      } catch {
        // Broken saved data: start fresh.
      }
      if (cancelled) return;
      loaded.current = true;
      setReady(true);
      void refresh();
    })();
    return () => {
      cancelled = true;
    };
  }, [key, userId, commit, refresh]);

  // Save a copy on the phone after every change.
  useEffect(() => {
    if (loaded.current) void AsyncStorage.setItem(key, JSON.stringify(state));
  }, [key, state]);

  // Live updates: when a friend votes or sends a message, refresh this phone.
  useEffect(() => {
    let channel = supabase.channel(`twg-live-${userId}`);
    for (const table of LIVE_TABLES) channel = channel.on('postgres_changes', { event: '*', schema: 'public', table }, refreshSoon);
    channel.subscribe();
    const sub = PhoneState.addEventListener('change', (s) => {
      if (s === 'active') refreshSoon();
    });
    return () => {
      sub.remove();
      clearTimeout(refreshTimer.current);
      void supabase.removeChannel(channel);
    };
  }, [userId, refreshSoon]);

  const dispatch = useCallback(
    (action: Action) => {
      // OFFLINE VIEWING: everything saved on the phone still shows, but we don't
      // pretend a change worked when it can't reach the database.
      if (offlineRef.current) {
        Alert.alert("You're offline", "You can still look at your trips, plans, and chat. Changes need the internet, so try this again when you're back online.");
        return;
      }
      const before = stateRef.current;
      const after = reducer(before, action);
      commit(after);

      if (action.type === 'createTrip') {
        covers.current = { ...covers.current, [action.id]: action.trip.cover };
        void AsyncStorage.setItem(COVERS_KEY, JSON.stringify(covers.current));
      }

      // Save changes one at a time, in order.
      pending.current += 1;
      setSaving(true);
      queue.current = queue.current
        .then(() => pushAction(supabase, userId, action, before, after))
        .then(() => setSyncProblem(undefined))
        .catch((e: unknown) => {
          const message = e instanceof Error ? e.message : 'Something went wrong.';
          setSyncProblem(message);
          Alert.alert("That didn't save", `${message}\n\nWe'll show the latest saved version.`);
        })
        .finally(() => {
          pending.current -= 1;
          if (pending.current === 0) {
            setSaving(false);
            refreshSoon();
          }
        });
    },
    [userId, commit, refreshSoon],
  );

  const joinWithCode = useCallback(
    async (code: string) => {
      const result = await joinTripByCode(supabase, code);
      if (result.tripId) await refresh();
      return result;
    },
    [refresh],
  );

  const makeNewJoinCode = useCallback(
    async (tripId: string) => {
      const result = await newJoinCode(supabase, tripId);
      if (result.code) await refresh();
      return result;
    },
    [refresh],
  );

  const saveMyProfile = useCallback(
    async (p: { name: string; color: string }) => {
      const result = await saveProfile(supabase, userId, p);
      if (!result.error) {
        // Show it right away, even before the refresh (and keep the color here if the database can't store it yet).
        const now = stateRef.current;
        commit({ ...now, people: { ...now.people, [userId]: { id: userId, name: p.name.trim(), color: p.color } } });
        await refresh();
        if (!result.colorSaved) {
          const after = stateRef.current;
          commit({ ...after, people: { ...after.people, [userId]: { ...after.people[userId], color: p.color } } });
        }
      }
      return result;
    },
    [userId, commit, refresh],
  );

  const value = useMemo(
    () => ({ state, dispatch, ready, saving, syncProblem, refresh, offline, lastSyncedAt, joinWithCode, makeNewJoinCode, saveMyProfile }),
    [state, dispatch, ready, saving, syncProblem, refresh, offline, lastSyncedAt, joinWithCode, makeNewJoinCode, saveMyProfile],
  );
  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): Store {
  const store = useContext(StoreContext);
  if (!store) throw new Error('useStore must be used inside <StoreProvider>.');
  return store;
}

export function useTrip(tripId: string | undefined): Trip | undefined {
  const { state } = useStore();
  return state.trips.find((t) => t.id === tripId);
}

export function usePerson(id: string) {
  const { state } = useStore();
  return state.people[id] ?? { id, name: 'Someone', color: '#888888' };
}
