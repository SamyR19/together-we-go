import { reducer } from '@/data/reducer';
import { buildDemoTrip, buildInitialState } from '@/data/seed';
import type { ItineraryItem } from '@/domain/types';

import { isTie, rankOptions, scoreOption } from '../decision';
import { balances, settleUp, sharesMatchTotal, splitEqual } from '../expenses';
import { buildSnapshot, findSharedWindows, summarizeBudget } from '../groupFit';
import { guessCategory, parseSharedLink } from '../importLink';
import { findConflicts, groupByDay, swapInBackup, wouldConflict } from '../itinerary';
import { isRealDate, parseMoney, validateAmount, validateDates, validateJoinCode, validateMessage, validateTripTitle } from '../validation';

const w = (start: string, end: string) => ({ start: `2027-03-13T${start}:00`, end: `2027-03-13T${end}:00` });

describe('Group Fit', () => {
  it('finds the time when everyone is free', () => {
    const out = findSharedWindows([[w('09:00', '20:00')], [w('11:00', '22:00')], [w('10:00', '18:00')]], 3);
    expect(out[0]).toMatchObject({ start: '2027-03-13T11:00:00', end: '2027-03-13T18:00:00', freeCount: 3 });
  });

  it('does not count touching windows as overlap', () => {
    expect(findSharedWindows([[w('09:00', '11:00')], [w('11:00', '13:00')]], 2)).toEqual([]);
  });

  it("doesn't double-count one person's overlapping windows", () => {
    const out = findSharedWindows([[w('09:00', '12:00'), w('10:00', '13:00')]], 2);
    expect(out).toEqual([]);
  });

  it('hides the budget until 3 people answer (privacy)', () => {
    const p = (min: number, max: number) => ({ userId: 'x', budgetMin: min, budgetMax: max, interests: [], pace: 'balanced' as const, hardNos: [], availability: [] });
    expect(summarizeBudget([p(10, 50), p(20, 60)])).toEqual({ hidden: true, responses: 2 });
    expect(summarizeBudget([p(10, 50), p(20, 60), p(30, 40)])).toMatchObject({ hidden: false, min: 30, max: 40, hasOverlap: true });
    expect(summarizeBudget([p(10, 20), p(30, 60), p(5, 90)])).toMatchObject({ hasOverlap: false, ceiling: 20 });
  });

  it('summarizes the demo trip in plain English, without names', () => {
    const snap = buildSnapshot(buildDemoTrip());
    expect(snap.responses).toBe(4);
    expect(snap.budget).toMatchObject({ hidden: false, min: 80, max: 110 });
    expect(snap.groupHardNos).toEqual(['heights']);
    expect(snap.headlines[0]).toContain('Sat 11 AM to 6 PM');
    expect(snap.headlines.join(' ')).not.toMatch(/Maya|Jordan|Priya|Leo/);
  });
});

describe('Decision Room scoring', () => {
  const trip = buildDemoTrip();
  const { fits, doesNotFit } = rankOptions(trip);

  it('knocks out options that break a hard no or the budget ceiling', () => {
    const out = doesNotFit.map((s) => s.place.id).sort();
    expect(out).toEqual(['skydeck', 'tasting']);
    expect(doesNotFit.find((s) => s.place.id === 'skydeck')?.excludedReason).toContain('heights');
  });

  it('scores every remaining option from 0 to 100 with a reason', () => {
    for (const s of fits) {
      expect(s.score).toBeGreaterThanOrEqual(0);
      expect(s.score).toBeLessThanOrEqual(100);
      expect(s.why).toMatch(/^Ranked high because/);
    }
  });

  it('ranks the unanimous pizza vote near the top', () => {
    expect(fits.slice(0, 3).map((s) => s.place.id)).toContain('pizza');
  });

  it('more yes votes raises the score', () => {
    const snap = buildSnapshot(trip);
    const place = trip.places.find((p) => p.id === 'bean')!;
    const before = scoreOption(place, [], snap).score!;
    const after = scoreOption(place, [{ placeId: 'bean', userId: 'a', choice: 'yes' }, { placeId: 'bean', userId: 'b', choice: 'yes' }], snap).score!;
    expect(after).toBeGreaterThan(before);
  });

  it('spots a tie', () => {
    const fake = (score: number, yes: number) => ({ score, tally: { yes, maybe: 0, no: 0, voted: yes } }) as never;
    expect(isTie([fake(80, 3), fake(80, 3)])).toBe(true);
    expect(isTie([fake(80, 3), fake(80, 2)])).toBe(false);
  });
});

describe('Itinerary', () => {
  const items: ItineraryItem[] = [
    { id: 'a', placeId: 'x', start: '2027-03-13T12:00:00', end: '2027-03-13T14:00:00', status: 'confirmed' },
    { id: 'b', placeId: 'y', start: '2027-03-13T12:00:00', end: '2027-03-13T15:00:00', status: 'backup', backupForId: 'a' },
    { id: 'c', placeId: 'z', start: '2027-03-13T13:30:00', end: '2027-03-13T15:00:00', status: 'flexible' },
  ];

  it('finds overlapping plans but ignores backups', () => {
    const conflicts = findConflicts(items);
    expect(conflicts).toHaveLength(1);
    expect(conflicts[0].map((i) => i.id)).toEqual(['a', 'c']);
  });

  it('warns before adding something that clashes', () => {
    expect(wouldConflict(items, { start: '2027-03-13T14:30:00', end: '2027-03-13T16:00:00' })?.id).toBe('c');
    expect(wouldConflict(items, { start: '2027-03-13T16:00:00', end: '2027-03-13T17:00:00' })).toBeUndefined();
  });

  it('swaps a backup in and keeps the old plan as the new backup', () => {
    const out = swapInBackup(items, 'b');
    expect(out.find((i) => i.id === 'b')).toMatchObject({ status: 'confirmed', backupForId: undefined });
    expect(out.find((i) => i.id === 'a')).toMatchObject({ status: 'backup', backupForId: 'b' });
    // swapping back works too
    expect(swapInBackup(out, 'a').find((i) => i.id === 'a')?.status).toBe('confirmed');
  });

  it('refuses to swap something that is not a backup', () => {
    expect(() => swapInBackup(items, 'a')).toThrow('not a backup');
  });

  it('groups by day in time order', () => {
    expect(groupByDay(buildDemoTrip().itinerary).map((d) => d.day)).toEqual(['2027-03-12', '2027-03-13', '2027-03-14']);
  });
});

describe('Trip Wallet', () => {
  it('splits evenly and the cents always add up', () => {
    const shares = splitEqual(10, ['a', 'b', 'c']);
    expect(shares.map((s) => s.amount)).toEqual([3.34, 3.33, 3.33]);
    expect(sharesMatchTotal(10, shares)).toBe(true);
  });

  it('avoids floating point mistakes', () => {
    expect(sharesMatchTotal(0.3, [{ amount: 0.1 }, { amount: 0.2 }])).toBe(true);
  });

  it('works out who owes whom with the fewest payments', () => {
    const b = balances(buildDemoTrip().expenses);
    // Maya paid $600 Airbnb (owed 4 x 120), owes me $55 for the cruise.
    expect(b.maya).toBe(480 - 55);
    expect(b.priya).toBe(-120); // she already paid me back for the cruise
    const transfers = settleUp(b);
    const total = (id: string) => transfers.filter((t) => t.from === id).reduce((s, t) => s + t.amount, 0);
    expect(total('priya')).toBe(120);
    expect(transfers.length).toBeLessThanOrEqual(4);
  });
});

describe('Social import', () => {
  it.each([
    ['https://www.tiktok.com/@a/video/1', 'tiktok'],
    ['Check this out! https://www.instagram.com/p/abc/ so good', 'instagram'],
    ['https://youtu.be/xyz', 'youtube'],
    ['https://maps.google.com/?q=Navy+Pier', 'maps'],
    ['https://www.google.com/maps/place/Art+Institute+of+Chicago/@41.8', 'maps'],
    ['https://example.com/blog', 'link'],
  ])('%s is a %s link', (text, type) => {
    const out = parseSharedLink(text);
    expect('error' in out ? out.error : out.sourceType).toBe(type);
  });

  it('guesses the name from map links', () => {
    const out = parseSharedLink('https://www.google.com/maps/place/Art+Institute+of+Chicago/@41.8');
    expect('error' in out ? '' : out.suggestedName).toBe('Art Institute of Chicago');
  });

  it('rejects text with no link', () => {
    expect(parseSharedLink('pizza place downtown')).toHaveProperty('error');
  });

  it('guesses a category from the name', () => {
    expect(guessCategory('Blue Bottle Coffee')).toBe('cafe');
    expect(guessCategory('Field Museum')).toBe('museum');
  });
});

describe('Input validation', () => {
  it('checks trip names', () => {
    expect(validateTripTitle('  ')).toBeTruthy();
    expect(validateTripTitle('x'.repeat(81))).toBeTruthy();
    expect(validateTripTitle('Chicago')).toBeNull();
  });

  it('checks dates', () => {
    expect(isRealDate('2027-02-30')).toBe(false);
    expect(isRealDate('2027-02-28')).toBe(true);
    expect(validateDates('2027-03-14', '2027-03-12').end).toMatch(/before it starts/);
    expect(validateDates('2027-03-12', '2027-03-14')).toEqual({});
  });

  it('checks money', () => {
    expect(parseMoney('$1,250.50')).toBe(1250.5);
    expect(parseMoney('12.345')).toBeNull();
    expect(validateAmount('0')).toBeTruthy();
    expect(validateAmount('abc')).toBeTruthy();
    expect(validateAmount('24.50')).toBeNull();
  });

  it('checks join codes and messages', () => {
    expect(validateJoinCode('sea-wkd')).toBeNull();
    expect(validateJoinCode('ABC')).toBeTruthy();
    expect(validateMessage('')).toBeTruthy();
    expect(validateMessage('x'.repeat(1001))).toBeTruthy();
  });
});

describe('Data store (reducer)', () => {
  const start = { ...buildInitialState(), onboarded: true };

  it('joins the demo Seattle trip with its code, only once', () => {
    const once = reducer(start, { type: 'joinTrip', code: 'SEAWKD' });
    expect(once.trips.map((t) => t.id)).toContain('seattle');
    expect(reducer(once, { type: 'joinTrip', code: 'SEAWKD' }).trips).toHaveLength(2);
  });

  it('saves my Group Fit privately and marks me done', () => {
    const s = reducer(start, {
      type: 'savePreferences',
      tripId: 'chicago',
      prefs: { budgetMin: 70, budgetMax: 100, interests: ['food'], pace: 'relaxed', hardNos: [], availability: [] },
    });
    const trip = s.trips[0];
    expect(trip.members.find((m) => m.userId === 'me')?.groupFitDone).toBe(true);
    expect(buildSnapshot(trip).budget).toMatchObject({ min: 80, max: 100 });
  });

  it('changes my vote instead of adding a second one', () => {
    let s = reducer(start, { type: 'vote', tripId: 'chicago', placeId: 'bean', choice: 'yes' });
    s = reducer(s, { type: 'vote', tripId: 'chicago', placeId: 'bean', choice: 'no' });
    const mine = s.trips[0].votes.filter((v) => v.placeId === 'bean' && v.userId === 'me');
    expect(mine).toEqual([{ placeId: 'bean', userId: 'me', choice: 'no' }]);
  });

  it('posts a trip update when a backup is swapped in', () => {
    const s = reducer(start, { type: 'swapBackup', tripId: 'chicago', backupId: 'i4' });
    expect(s.trips[0].updates[0].summary).toMatch(/Kayak tour.*moved to backup/);
  });
});
