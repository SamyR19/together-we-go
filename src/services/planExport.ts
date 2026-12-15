import type { Trip } from '@/domain/types';
import { groupByDay } from '@/services/itinerary';
import { formatDateRange, formatDay, formatTime } from '@/services/time';

/**
 * TAKING THE PLAN OUTSIDE THE APP: into your phone's calendar, or into a
 * group chat as a message or a picture. These helpers only build the
 * words and dates; the screens open the phone's own calendar and share sheet.
 */

export type CalendarDraft = {
  title: string;
  startDate: Date;
  endDate: Date;
  allDay?: boolean;
  location?: string;
  notes?: string;
};

/** Our times are local "2027-03-12T14:00:00" strings, so new Date() reads them as phone time. */
function localDate(iso: string): Date {
  return new Date(iso.length === 10 ? `${iso}T00:00:00` : iso);
}

/** One plan on the calendar, like "Art Institute (Chicago Spring Break)". */
export function itemCalendarDraft(trip: Pick<Trip, 'title' | 'places' | 'itinerary'>, itemId: string): CalendarDraft | undefined {
  const item = trip.itinerary.find((i) => i.id === itemId);
  if (!item) return undefined;
  const place = trip.places.find((p) => p.id === item.placeId);
  const backup = trip.itinerary.find((i) => i.status === 'backup' && i.backupForId === item.id);
  const backupPlace = backup ? trip.places.find((p) => p.id === backup.placeId) : undefined;
  const notes = [
    item.notes,
    backupPlace ? `Backup if it rains: ${backupPlace.name}` : undefined,
    `Planned with Together We Go for ${trip.title}.`,
  ].filter(Boolean);
  return {
    title: `${place?.name ?? 'Plan'} (${trip.title})`,
    startDate: localDate(item.start),
    endDate: localDate(item.end),
    location: place?.address || place?.name,
    notes: notes.join('\n'),
  };
}

/** The whole trip as one all-day event, with the plan in the notes. */
export function tripCalendarDraft(trip: Trip): CalendarDraft | undefined {
  if (!trip.startDate) return undefined;
  const end = localDate(trip.endDate || trip.startDate);
  end.setDate(end.getDate() + 1); // all-day events end the next morning
  return {
    title: trip.title,
    startDate: localDate(trip.startDate),
    endDate: end,
    allDay: true,
    location: trip.destination || undefined,
    notes: planText(trip, { withHeader: false }),
  };
}

export type PlanDay = { day: string; label: string; lines: { time: string; name: string; backup?: string }[] };

/** The plan, day by day, skipping backups (they show next to what they replace). */
export function planDays(trip: Pick<Trip, 'places' | 'itinerary'>): PlanDay[] {
  const main = trip.itinerary.filter((i) => i.status !== 'backup');
  return groupByDay(main).map(({ day, items }) => ({
    day,
    label: formatDay(day),
    lines: items.map((i) => {
      const backup = trip.itinerary.find((b) => b.status === 'backup' && b.backupForId === i.id);
      return {
        time: formatTime(i.start),
        name: trip.places.find((p) => p.id === i.placeId)?.name ?? 'Plan',
        backup: backup ? trip.places.find((p) => p.id === backup.placeId)?.name : undefined,
      };
    }),
  }));
}

/** The plan as a plain message for a group chat. */
export function planText(trip: Trip, opts: { withHeader?: boolean } = {}): string {
  const days = planDays(trip);
  const header = opts.withHeader === false ? [] : [`${trip.title}${trip.destination ? `, ${trip.destination}` : ''}`, trip.startDate ? formatDateRange(trip.startDate, trip.endDate) : '', ''];
  if (days.length === 0) return [...header, 'No plans yet.'].join('\n').trim();
  const body = days.flatMap((d) => [d.label, ...d.lines.map((l) => `  ${l.time}  ${l.name}${l.backup ? ` (rain backup: ${l.backup})` : ''}`), '']);
  return [...header, ...body, 'Made with Together We Go'].filter((l, i, all) => !(l === '' && all[i - 1] === '')).join('\n').trim();
}
