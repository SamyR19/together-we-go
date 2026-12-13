import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from 'react';

import type { AppState, Trip } from '@/domain/types';

import { reducer, type Action } from './reducer';
import { buildInitialState } from './seed';

/**
 * DEMO-MODE DATA STORE ("LocalRepository" in docs/04-architecture.md)
 * Keeps all trip data on the phone and saves it with AsyncStorage, so
 * it survives closing the app. No internet needed.
 */
const STORAGE_KEY = 'together-we-go/state/v1';

type Store = {
  state: AppState;
  dispatch: (action: Action) => void;
  ready: boolean;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, buildInitialState);
  const [ready, setReady] = useState(false);
  const loaded = useRef(false);

  // Load saved data once when the app opens.
  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (raw) dispatch({ type: 'hydrate', state: JSON.parse(raw) as AppState });
      })
      .catch(() => {
        // If saved data is broken, start fresh with the demo.
      })
      .finally(() => {
        loaded.current = true;
        setReady(true);
      });
  }, []);

  // Save after every change (only after loading, so we don't overwrite saved data).
  useEffect(() => {
    if (loaded.current) void AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const value = useMemo(() => ({ state, dispatch, ready }), [state, ready]);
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
