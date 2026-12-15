import type { Message, Trip } from '@/domain/types';
import { formatDay, formatTime } from './time';

/** What a chat message points at, ready to show as a tag. */
export type MessageLink = {
  kind: 'place' | 'item';
  id: string;
  /** Short name for the tag, like "Pier 39" or "Pier 39 · Sat 2:00 PM" */
  label: string;
  /** Where tapping the tag goes */
  path: `/trip/${string}/ideas` | `/trip/${string}/plan`;
};

/** US-30: find the idea or plan item a message is linked to. Links to removed things show nothing. */
export function messageLink(trip: Trip, m: Message): MessageLink | undefined {
  if (m.linkedItemId) {
    const item = trip.itinerary.find((i) => i.id === m.linkedItemId);
    if (!item) return undefined;
    const place = trip.places.find((p) => p.id === item.placeId);
    return {
      kind: 'item',
      id: item.id,
      label: `${place?.name ?? 'Plan item'} · ${formatDay(item.start.slice(0, 10))} ${formatTime(item.start)}`,
      path: `/trip/${trip.id}/plan`,
    };
  }
  if (m.linkedPlaceId) {
    const place = trip.places.find((p) => p.id === m.linkedPlaceId);
    if (!place) return undefined;
    return { kind: 'place', id: place.id, label: place.name, path: `/trip/${trip.id}/ideas` };
  }
  return undefined;
}

/** Messages that talk about one idea or plan item, oldest first. */
export function messagesAbout(trip: Trip, kind: 'place' | 'item', id: string): Message[] {
  return trip.messages.filter((m) => (kind === 'place' ? m.linkedPlaceId === id && !m.linkedItemId : m.linkedItemId === id));
}

/** Pinned messages, newest first, for the bar at the top of the chat. */
export function pinnedMessages(trip: Trip): Message[] {
  return trip.messages.filter((m) => m.pinned).reverse();
}

/** Only the organizer pins. Anyone can link their own message. */
export function canPin(trip: Trip, userId: string): boolean {
  return trip.members.some((m) => m.userId === userId && m.role === 'organizer');
}
