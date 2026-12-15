import type { Trip } from '@/domain/types';

/**
 * US-02: the invite text. The link opens the Join screen with the code
 * filled in (on a phone that has the app). The code is always in the
 * text too, so it works even if the link doesn't.
 */
export function inviteMessage(trip: Pick<Trip, 'title' | 'joinCode'>, link: string): string {
  return `Join my trip "${trip.title}" on Together We Go.\nCode: ${trip.joinCode}\n${link}`;
}
