import type { ItineraryItem, Place, Trip } from '@/domain/types';

import { dayKey, formatDay, toMs } from './time';

/** One plan item on the Plans tab, with the trip and place it belongs to. */
export type AgendaItem = { item: ItineraryItem; trip: Trip; place?: Place };
export type AgendaDay = { day: string; label: string; items: AgendaItem[] };

const pad = (n: number) => String(n).padStart(2, '0');
/** Today as YYYY-MM-DD on this phone. */
export function localDay(now = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** "Today", "Tomorrow", or "Sat, Mar 13". */
export function dayLabel(day: string, today: string): string {
  if (day === today) return 'Today';
  const t = new Date(`${today}T12:00:00`);
  t.setDate(t.getDate() + 1);
  if (day === localDay(t)) return 'Tomorrow';
  return formatDay(day);
}

/**
 * PLANS TAB: every plan item from all your trips, by day, today first.
 * Days that are over are left out. Backups stay (marked as backups) so
 * you know there's a rainy-day option. Archived trips are left out.
 */
export function buildAgenda(trips: Trip[], opts: { now?: Date; hide?: Set<string> } = {}): AgendaDay[] {
  const today = localDay(opts.now);
  const all: AgendaItem[] = [];
  for (const trip of trips) {
    if (opts.hide?.has(trip.id)) continue;
    for (const item of trip.itinerary) {
      if (dayKey(item.start) < today) continue;
      all.push({ item, trip, place: trip.places.find((p) => p.id === item.placeId) });
    }
  }
  // Backups go right after the plan they'd replace, at the same time.
  all.sort((a, b) => toMs(a.item.start) - toMs(b.item.start) || (a.item.status === 'backup' ? 1 : 0) - (b.item.status === 'backup' ? 1 : 0));
  const days = new Map<string, AgendaItem[]>();
  for (const a of all) {
    const key = dayKey(a.item.start);
    days.set(key, [...(days.get(key) ?? []), a]);
  }
  return [...days.entries()].map(([day, items]) => ({ day, label: dayLabel(day, today), items }));
}

/** The next thing that hasn't finished yet (not a backup), for the card at the top. */
export function nextUp(days: AgendaDay[], now = new Date()): AgendaItem | undefined {
  for (const d of days) {
    for (const a of d.items) {
      if (a.item.status === 'backup' || a.item.status === 'completed') continue;
      if (toMs(a.item.end) > now.getTime()) return a;
    }
  }
  return undefined;
}

/** "Now", "In 25 min", "In 3 hr", "Tomorrow", "In 12 days". */
export function startsIn(item: ItineraryItem, now = new Date()): string {
  const start = toMs(item.start);
  const end = toMs(item.end);
  const t = now.getTime();
  if (t >= start && t < end) return 'Happening now';
  const mins = Math.round((start - t) / 60000);
  if (mins < 60) return `In ${Math.max(1, mins)} min`;
  const today = localDay(now);
  const day = dayKey(item.start);
  if (day === today) return `In ${Math.round(mins / 60)} hr`;
  if (dayLabel(day, today) === 'Tomorrow') return 'Tomorrow';
  const days = Math.round((new Date(`${day}T12:00:00`).getTime() - new Date(`${today}T12:00:00`).getTime()) / 86400000);
  return `In ${days} days`;
}
