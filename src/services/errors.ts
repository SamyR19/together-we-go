/**
 * Turns database and network errors into plain words. The raw message
 * is only kept when we don't recognize it, so nothing is hidden.
 */
export function friendlyError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes('network request failed') || m.includes('failed to fetch') || m.includes('network') || m.includes('timed out') || m.includes('timeout'))
    return "Can't reach the internet. Check your Wi-Fi or data and try again.";
  if (m.includes('jwt') || m.includes('not authenticated') || m.includes('refresh token'))
    return 'Your sign-in ran out. Sign out and sign in again.';
  if (m.includes('row-level security') || m.includes('permission denied') || m.includes('not allowed'))
    return "You don't have permission to do that in this trip.";
  if (m.includes('duplicate key')) return 'That was already saved.';
  if (m.includes('violates check constraint') || m.includes('invalid input')) return "Something in that wasn't valid. Check it and try again.";
  if (m.includes('rate limit') || m.includes('too many')) return 'Too many tries. Wait a minute and try again.';
  return message;
}

/** True when the problem is the connection, not the data. */
export function isNetworkError(message: string): boolean {
  return friendlyError(message).startsWith("Can't reach the internet");
}

/** Offline only when the phone says so for sure (unknown counts as online). */
export function isOffline(net: { isConnected?: boolean | null; isInternetReachable?: boolean | null }): boolean {
  return net.isConnected === false || net.isInternetReachable === false;
}
