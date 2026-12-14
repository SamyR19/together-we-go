/** Small helpers for sign-in screens. No internet here, so they're easy to test. */

/** Turns Supabase's error messages into friendlier ones. */
export function friendlyAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('invalid login credentials')) return "That email and password don't match. Check them and try again.";
  if (m.includes('email not confirmed')) return 'Check your email and tap the confirm link first, then sign in.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'That email already has an account. Try signing in.';
  if (m.includes('password should be') || m.includes('weak')) return 'Pick a stronger password: at least 8 characters.';
  if (m.includes('rate limit') || m.includes('too many')) return 'Too many tries. Wait a minute and try again.';
  if (m.includes('network') || m.includes('fetch')) return "Can't reach the internet. Check your connection, or try the demo.";
  if (m.includes('signups not allowed') || m.includes('signup is disabled')) return 'New accounts are turned off right now.';
  return message;
}

/** Reads tokens out of a "reset password" link (they come after the # sign). */
export function tokensFromUrl(url: string): { accessToken: string; refreshToken: string; type?: string } | null {
  const part = url.includes('#') ? url.split('#')[1] : url.split('?')[1];
  if (!part) return null;
  const params = new URLSearchParams(part);
  const accessToken = params.get('access_token');
  const refreshToken = params.get('refresh_token');
  if (!accessToken || !refreshToken) return null;
  return { accessToken, refreshToken, type: params.get('type') ?? undefined };
}
