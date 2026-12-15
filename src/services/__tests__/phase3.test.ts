import { reducer } from '@/data/reducer';
import { buildDemoTrip, buildInitialState } from '@/data/seed';
import type { Trip } from '@/domain/types';

import { rankOptions, spinWheel, tieContenders, wheelOptions, type ScoredOption } from '../decision';
import { findDuplicate, normalizeUrl } from '../importLink';
import { moveConflict, moveToDay } from '../itinerary';
import { buildRecap, FAVORITE_PREFIX } from '../recap';

const opt = (id: string, score: number, no = 0) => ({ place: { id, name: id }, score, tally: { yes: 0, maybe: 0, no, voted: no } }) as unknown as ScoredOption;

describe('US-13: spot duplicates', () => {
  const places = [
    { name: "Lou Malnati's", sourceUrl: 'https://www.tiktok.com/@chi/video/123?lang=en' },
    { name: 'Art Institute of Chicago' },
  ];
  it('matches the same link, ignoring https, www, and tracking', () => {
    expect(normalizeUrl('https://www.tiktok.com/@chi/video/123/?is_from_webapp=1')).toBe('tiktok.com/@chi/video/123');
    expect(findDuplicate(places, { name: 'Something else', url: 'http://tiktok.com/@chi/video/123' })?.name).toBe("Lou Malnati's");
  });
  it('matches the same or a very close name', () => {
    expect(findDuplicate(places, { name: 'lou malnatis' })?.name).toBe("Lou Malnati's");
    expect(findDuplicate(places, { name: 'The Art Institute of Chicago' })?.name).toBe('Art Institute of Chicago');
  });
  it("doesn't flag different places", () => {
    expect(findDuplicate(places, { name: 'Navy Pier' })).toBeUndefined();
    expect(findDuplicate(places, { name: 'Lou' })).toBeUndefined();
  });
});

describe('US-18: break a tie fairly', () => {
  it('is a tie when the top two are within 5 points', () => {
    expect(tieContenders([opt('a', 80), opt('b', 76), opt('c', 60)]).map((o) => o.place.id)).toEqual(['a', 'b']);
    expect(tieContenders([opt('a', 80), opt('b', 74)])).toEqual([]);
    expect(tieContenders([opt('a', 80)])).toEqual([]);
  });
  it('keeps "Not for me" ideas off the wheel', () => {
    expect(wheelOptions([opt('a', 80), opt('b', 79, 1)]).map((o) => o.place.id)).toEqual(['a']);
  });
  it('spins fairly across every option', () => {
    const list = ['a', 'b', 'c'];
    expect(spinWheel(list, () => 0)).toBe('a');
    expect(spinWheel(list, () => 0.5)).toBe('b');
    expect(spinWheel(list, () => 0.9999)).toBe('c');
    expect(spinWheel([], () => 0.5)).toBeUndefined();
  });
  it('works with real ranked ideas from the sample trip', () => {
    const { fits } = rankOptions(buildDemoTrip());
    const close = tieContenders(fits);
    for (const o of close) expect((fits[0].score ?? 0) - (o.score ?? 0)).toBeLessThanOrEqual(5);
  });
});

describe('US-23: move a plan item to another day', () => {
  it('keeps the same times and length, even past midnight', () => {
    expect(moveToDay({ start: '2027-03-12T14:00:00', end: '2027-03-12T16:30:00' }, '2027-03-14')).toEqual({ start: '2027-03-14T14:00:00', end: '2027-03-14T16:30:00' });
    expect(moveToDay({ start: '2027-03-12T23:00:00', end: '2027-03-13T01:00:00' }, '2027-03-13')).toEqual({ start: '2027-03-13T23:00:00', end: '2027-03-14T01:00:00' });
  });
  it('finds a clash on the new day, but not with itself or its backup', () => {
    const items = [
      { id: 'a', placeId: 'p1', start: '2027-03-12T14:00:00', end: '2027-03-12T16:00:00', status: 'confirmed' },
      { id: 'b', placeId: 'p2', start: '2027-03-13T15:00:00', end: '2027-03-13T17:00:00', status: 'confirmed' },
      { id: 'c', placeId: 'p3', start: '2027-03-12T14:00:00', end: '2027-03-12T16:00:00', status: 'backup', backupForId: 'a' },
    ] as Trip['itinerary'];
    expect(moveConflict(items, 'a', '2027-03-13')?.id).toBe('b');
    expect(moveConflict(items, 'a', '2027-03-14')).toBeUndefined();
  });
  it('moves the item and its backup together', () => {
    const start = buildInitialState();
    const trip = start.trips[0];
    const item = trip.itinerary.find((i) => i.status !== 'backup')!;
    const day = trip.endDate;
    const next = reducer(start, { type: 'moveItem', tripId: trip.id, itemId: item.id, day });
    const moved = next.trips[0].itinerary.filter((i) => i.id === item.id || i.backupForId === item.id);
    for (const i of moved) expect(i.start.slice(0, 10)).toBe(day);
  });
});

describe('US-31: trip recap', () => {
  it('adds up what was done, favorites, and money vs. budget', () => {
    const trip = buildDemoTrip();
    const done = { ...trip, itinerary: trip.itinerary.map((i, n) => (n === 0 ? { ...i, status: 'completed' as const } : i)) };
    const withMoment = { ...done, messages: [...done.messages, { id: 'm1', senderId: done.members[0].userId, body: `${FAVORITE_PREFIX}Pizza at midnight`, createdAt: '2027-03-14T23:00:00' }] };
    const recap = buildRecap(withMoment);
    expect(recap.done).toHaveLength(1);
    expect(recap.topVoted.length).toBeLessThanOrEqual(3);
    expect(recap.favorites).toEqual([{ userId: done.members[0].userId, text: 'Pizza at midnight', at: '2027-03-14T23:00:00' }]);
    expect(recap.spent).toBeGreaterThan(0);
    if (recap.budget) expect(['under', 'within', 'over']).toContain(recap.budgetVerdict);
  });
});
