import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

import type { Database } from '@/types/database';

/**
 * The Supabase client: how the app talks to our database.
 *
 * The URL and key come from the .env file (see .env.example).
 * The "publishable" key is SAFE to ship inside the app. It can only do
 * what our Row Level Security rules allow. The secret "service role"
 * key must NEVER go in the app or in GitHub.
 */
const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

/** False when the .env file is missing. The app then runs in demo mode. */
export const isSupabaseConfigured = Boolean(url && key);

export const supabase = createClient<Database>(
  url ?? 'http://localhost:54321',
  key ?? 'missing-key',
  {
    auth: {
      // Keep people logged in between app launches.
      storage: Platform.OS === 'web' && typeof window === 'undefined' ? undefined : AsyncStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  },
);

// Only refresh the login token while the app is open on screen.
// This saves battery and avoids errors when the phone is asleep.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') {
      void supabase.auth.startAutoRefresh();
    } else {
      void supabase.auth.stopAutoRefresh();
    }
  });
}
