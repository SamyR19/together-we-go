import { buildInitialState } from '@/data/seed';
import type { Trip } from '@/domain/types';

import { countdown, planTasks, tripProgress, tripStatus } from '../tripProgress';

const state = buildInitialState();
const base = state.trips[0];
const me = state.meId;
const fresh = (): Trip => ({ ...base, startDate: '2027-03-12', endDate: '2027-03-14', members: [{ userId: me, role: 'organizer', groupFitDone: false }], places: [], votes: [], itinerary: [], expenses: [] });

describe('tripProgress', () => {
  it('comes from real tasks, never a made-up number', () => {
    const p = tripProgress(base, me);
    const done = planTasks(base, me).filter((t) => t.done).length;
    expect(p.done).toBe(done);
    expect(p.remaining).toBe(p.total - done);
    expect(p.percent).toBe(Math.round((done / p.total) * 100));
  });

  it('starts low on a new trip and points at an unfinished task', () => {
    const p = tripProgress(fresh(), me);
    expect(p.percent).toBeLessThan(50);
    expect(p.next).toBeDefined();
    expect(p.next?.done).toBe(false);
  });

  it('moves forward when Group Fit is done', () => {
    const t = fresh();
    const before = tripProgress(t, me).done;
    t.members = [{ userId: me, role: 'organizer', groupFitDone: true }];
    expect(tripProgress(t, me).done).toBeGreaterThan(before);
  });
});

describe('tripStatus and countdown', () => {
  it('reads the dates', () => {
    const t = fresh();
    expect(tripStatus(t, '2027-01-01')).toBe('planning');
    expect(tripStatus(t, '2027-03-13')).toBe('inProgress');
    expect(tripStatus(t, '2027-03-15')).toBe('completed');
    expect(countdown(t, '2027-03-01')).toBe('In 11 days');
    expect(countdown(t, '2027-03-11')).toBe('Tomorrow');
    expect(countdown(t, '2027-03-13')).toBe('Day 2 of 3');
  });
});
