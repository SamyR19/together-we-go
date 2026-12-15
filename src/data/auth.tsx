import type { Session } from '@supabase/supabase-js';
import * as Linking from 'expo-linking';
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';

import { friendlyAuthError, tokensFromUrl } from './authHelpers';

export { friendlyAuthError } from './authHelpers';

/**
 * ACCOUNTS (email + password, using Supabase Auth)
 *
 * - Signed in: the app syncs with the database (two phones see the same trip).
 * - Signed out: the app runs the offline demo, with pretend friends.
 *
 * Every function returns a plain-English error instead of throwing,
 * so screens can show it next to the right box.
 */
type Result = { error?: string };

type Auth = {
  /** True until we know if someone is already signed in. */
  loading: boolean;
  session: Session | null;
  /** False if the .env file is missing. Then only the demo works. */
  available: boolean;
  /** True right after someone opens a "reset password" email link. */
  recovering: boolean;
  signUp: (name: string, email: string, password: string) => Promise<Result & { needsConfirm?: boolean }>;
  signIn: (email: string, password: string) => Promise<Result>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<Result>;
  setNewPassword: (password: string) => Promise<Result>;
};

const AuthContext = createContext<Auth | null>(null);

/** Where the "reset password" email link sends people back to (this app). */
export const RESET_REDIRECT = Linking.createURL('/reset-password');

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [recovering, setRecovering] = useState(false);

  useEffect(() => {
    if (!isSupabaseConfigured) return;
    supabase.auth
      .getSession()
      .then(({ data }) => setSession(data.session))
      .finally(() => setLoading(false));
    const { data } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      if (event === 'PASSWORD_RECOVERY') setRecovering(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // A "reset password" link opens the app with tokens. Sign in with them
  // so the person can pick a new password.
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const handle = async (url: string | null) => {
      const tokens = url ? tokensFromUrl(url) : null;
      if (!tokens) return;
      const { error } = await supabase.auth.setSession({ access_token: tokens.accessToken, refresh_token: tokens.refreshToken });
      if (!error && tokens.type === 'recovery') setRecovering(true);
    };
    void Linking.getInitialURL().then(handle);
    const sub = Linking.addEventListener('url', ({ url }) => void handle(url));
    return () => sub.remove();
  }, []);

  const value = useMemo<Auth>(
    () => ({
      loading,
      session,
      available: isSupabaseConfigured,
      recovering,
      async signUp(name, email, password) {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { display_name: name.trim() } },
        });
        if (error) return { error: friendlyAuthError(error.message) };
        // If "Confirm email" is on, there's no session until they tap the email link.
        return { needsConfirm: !data.session };
      },
      async signIn(email, password) {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        return error ? { error: friendlyAuthError(error.message) } : {};
      },
      async signOut() {
        await supabase.auth.signOut();
      },
      async sendPasswordReset(email) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: RESET_REDIRECT });
        return error ? { error: friendlyAuthError(error.message) } : {};
      },
      async setNewPassword(password) {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) return { error: friendlyAuthError(error.message) };
        setRecovering(false);
        return {};
      },
    }),
    [loading, session, recovering],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): Auth {
  const auth = useContext(AuthContext);
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>.');
  return auth;
}
