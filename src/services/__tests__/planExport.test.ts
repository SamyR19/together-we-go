import { buildDemoTrip } from '@/data/seed';
import { itemCalendarDraft, planDays, planText, tripCalendarDraft } from '@/services/planExport';

describe('taking the plan out of the app', () => {
  const trip = buildDemoTrip();

  it('lists each day without showing backups as their own plans', () => {
    const days = planDays(trip);
    const shownCount = days.reduce((n, d) => n + d.lines.length, 0);
    expect(shownCount).toBe(trip.itinerary.filter((i) => i.status !== 'backup').length);
    expect(days.map((d) => d.day)).toEqual([...days.map((d) => d.day)].sort());
  });

  it('writes a plain message with the title, plans, and rain backups', () => {
    const text = planText(trip);
    expect(text.startsWith(trip.title)).toBe(true);
    expect(text).toContain('Made with Together We Go');
    const backup = trip.itinerary.find((i) => i.status === 'backup');
    if (backup) expect(text).toContain('rain backup:');
    expect(text).not.toMatch(/\n\n\n/);
  });

  it('says so when there are no plans', () => {
    expect(planText({ ...trip, itinerary: [] })).toContain('No plans yet.');
  });

  it('fills in a calendar event for one plan', () => {
    const item = trip.itinerary.find((i) => i.status !== 'backup')!;
    const draft = itemCalendarDraft(trip, item.id)!;
    expect(draft.title).toContain(trip.title);
    expect(draft.startDate.getTime()).toBeLessThan(draft.endDate.getTime());
    expect(draft.notes).toContain('Together We Go');
    expect(itemCalendarDraft(trip, 'nope')).toBeUndefined();
  });

  it('makes the whole trip one all-day event that ends the morning after', () => {
    const draft = tripCalendarDraft(trip)!;
    expect(draft.allDay).toBe(true);
    const days = Math.round((draft.endDate.getTime() - draft.startDate.getTime()) / 86400000);
    const tripDays = Math.round((new Date(`${trip.endDate}T00:00:00`).getTime() - new Date(`${trip.startDate}T00:00:00`).getTime()) / 86400000) + 1;
    expect(days).toBe(tripDays);
    expect(tripCalendarDraft({ ...trip, startDate: '' })).toBeUndefined();
  });
});
