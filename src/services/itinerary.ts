import type { ItineraryItem } from '@/domain/types';

import { dayKey, fromMs, toMs } from './time';

/**
 * ITINERARY SERVICE
 * Catches overlapping plans and handles backup swaps.
 */

/** Backups don't count, since they're not actually happening. */
function isActive(item: ItineraryItem) {
  return item.status !== 'backup';
}

export function overlaps(a: { start: string; end: string }, b: { start: string; end: string }): boolean {
  return toMs(a.start) < toMs(b.end) && toMs(b.start) < toMs(a.end);
}

/** Every pair of active items that happen at the same time. */
export function findConflicts(items: ItineraryItem[]): [ItineraryItem, ItineraryItem][] {
  const active = items.filter(isActive).sort((a, b) => toMs(a.start) - toMs(b.start));
  const out: [ItineraryItem, ItineraryItem][] = [];
  for (let i = 0; i < active.length; i++) {
    for (let j = i + 1; j < active.length; j++) {
      if (toMs(active[j].start) >= toMs(active[i].end)) break;
      out.push([active[i], active[j]]);
    }
  }
  return out;
}

/** Would adding this new item clash with the plan? Returns the clashing item. */
export function wouldConflict(items: ItineraryItem[], next: { start: string; end: string }) {
  return items.filter(isActive).find((i) => overlaps(i, next));
}

/**
 * Swap a backup in. The backup becomes "confirmed" and the old plan
 * becomes the backup (so you can swap back if the weather changes).
 */
export function swapInBackup(items: ItineraryItem[], backupId: string): ItineraryItem[] {
  const backup = items.find((i) => i.id === backupId);
  if (!backup || backup.status !== 'backup' || !backup.backupForId) {
    throw new Error('That item is not a backup.');
  }
  const original = items.find((i) => i.id === backup.backupForId);
  if (!original) throw new Error('The plan this backup replaces is missing.');

  return items.map((i) => {
    if (i.id === backup.id) return { ...i, status: 'confirmed', backupForId: undefined };
    if (i.id === original.id) return { ...i, status: 'backup', backupForId: backup.id };
    return i;
  });
}

/** Items grouped by day, sorted by start time. */
export function groupByDay(items: ItineraryItem[]): { day: string; items: ItineraryItem[] }[] {
  const map = new Map<string, ItineraryItem[]>();
  for (const item of [...items].sort((a, b) => toMs(a.start) - toMs(b.start))) {
    const key = dayKey(item.start);
    map.set(key, [...(map.get(key) ?? []), item]);
  }
  return [...map.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([day, list]) => ({ day, items: list }));
}

/** US-23: the same times on a different day. Keeps the length, even past midnight. */
export function moveToDay(item: { start: string; end: string }, day: string): { start: string; end: string } {
  const start = `${day}${item.start.slice(10)}`;
  return { start, end: fromMs(toMs(start) + (toMs(item.end) - toMs(item.start))) };
}

/** Would moving this item to `day` clash with something already planned that day? */
export function moveConflict(items: ItineraryItem[], itemId: string, day: string) {
  const item = items.find((i) => i.id === itemId);
  if (!item) return undefined;
  const others = items.filter((i) => i.id !== itemId && i.backupForId !== itemId);
  return wouldConflict(others, moveToDay(item, day));
}
