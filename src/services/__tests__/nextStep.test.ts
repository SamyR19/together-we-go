import { buildInitialState } from '@/data/seed';

import { contrastRatio } from '@/theme';

import { nextStep, tripGradient } from '../nextStep';

describe('nextStep', () => {
  const state = buildInitialState();
  const trip = state.trips[0];

  it('asks you to do Group Fit first', () => {
    expect(nextStep(trip, state.meId).kind).toBe('groupFit');
  });

  it('asks you to vote once Group Fit is done', () => {
    const done = { ...trip, members: trip.members.map((m) => ({ ...m, groupFitDone: true })) };
    expect(nextStep(done, state.meId).kind).toBe('vote');
  });

  it('asks for ideas on an empty trip', () => {
    const empty = { ...trip, places: [], members: trip.members.map((m) => ({ ...m, groupFitDone: true })) };
    expect(nextStep(empty, state.meId).kind).toBe('addIdeas');
  });

  it('keeps white text readable on every card color', () => {
    for (const id of ['a', 'b', 'c', 'd', 'e', 'chicago', 'seattle', 'xyz', 'trip-1', 'trip-2']) {
      expect(contrastRatio('#FFFFFF', tripGradient(id)[0])).toBeGreaterThanOrEqual(4.5);
    }
  });

  it('gives the same colors for the same trip', () => {
    expect(tripGradient('chicago')).toEqual(tripGradient('chicago'));
  });
});
