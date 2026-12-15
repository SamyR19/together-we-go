import { buildInitialState } from '@/data/seed';
import type { Trip } from '@/domain/types';

import { buildAgenda, dayLabel, nextUp, startsIn } from '../agenda';

const base = buildInitialState().trips[0];
const item = (id: string, start: string, end: string, status: 'confirmed' | 'flexible' | 'backup' | 'completed' = 'confirmed') => ({
  id,
  placeId: base.places[0].id,
  start,
  end,
  status,
});
const trip = (id: string, itinerary: Trip['itinerary']): Trip => ({ ...base, id, title: `Trip ${id}`, itinerary });
const now = new Date('2027-03-12T09:00:00');

describe('buildAgenda', () => {
  it('puts every trip together by day, today first, and leaves out past days', () => {
    const a = trip('a', [item('a1', '2027-03-13T10:00:00', '2027-03-13T11:00:00'), item('old', '2027-03-10T10:00:00', '2027-03-10T11:00:00')]);
    const b = trip('b', [item('b1', '2027-03-12T18:00:00', '2027-03-12T20:00:00')]);
    const days = buildAgenda([a, b], { now });
    expect(days.map((d) => d.label)).toEqual(['Today', 'Tomorrow']);
    expect(days[0].items[0].trip.id).toBe('b');
    expect(days.flatMap((d) => d.items).some((x) => x.item.id === 'old')).toBe(false);
  });

  it('leaves out hidden (archived) trips', () => {
    const a = trip('a', [item('a1', '2027-03-13T10:00:00', '2027-03-13T11:00:00')]);
    expect(buildAgenda([a], { now, hide: new Set(['a']) })).toEqual([]);
  });

  it('keeps a backup right after the plan it would replace', () => {
    const a = trip('a', [item('bk', '2027-03-12T10:00:00', '2027-03-12T11:00:00', 'backup'), item('main', '2027-03-12T10:00:00', '2027-03-12T11:00:00')]);
    expect(buildAgenda([a], { now })[0].items.map((x) => x.item.id)).toEqual(['main', 'bk']);
  });
});

describe('next up', () => {
  it('skips backups and finished items', () => {
    const a = trip('a', [
      item('done', '2027-03-12T10:00:00', '2027-03-12T11:00:00', 'completed'),
      item('bk', '2027-03-12T12:00:00', '2027-03-12T13:00:00', 'backup'),
      item('next', '2027-03-12T14:00:00', '2027-03-12T15:00:00'),
    ]);
    expect(nextUp(buildAgenda([a], { now }), now)?.item.id).toBe('next');
  });

  it('says when it starts in plain words', () => {
    expect(startsIn(item('x', '2027-03-12T09:20:00', '2027-03-12T10:00:00'), now)).toBe('In 20 min');
    expect(startsIn(item('x', '2027-03-12T08:30:00', '2027-03-12T10:00:00'), now)).toBe('Happening now');
    expect(startsIn(item('x', '2027-03-12T14:00:00', '2027-03-12T15:00:00'), now)).toBe('In 5 hr');
    expect(startsIn(item('x', '2027-03-13T14:00:00', '2027-03-13T15:00:00'), now)).toBe('Tomorrow');
    expect(startsIn(item('x', '2027-03-20T14:00:00', '2027-03-20T15:00:00'), now)).toBe('In 8 days');
    expect(dayLabel('2027-03-14', '2027-03-12')).toBe('Sun, Mar 14');
  });
});
