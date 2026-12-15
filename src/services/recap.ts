import type { Trip } from '@/domain/types';

import { tripTotal } from './expenses';
import { buildSnapshot } from './groupFit';
import { daysBetween } from './time';

/**
 * TRIP RECAP (US-31)
 * What the group did, what they loved, and how the spending compared
 * with the budget everyone gave in Group Fit.
 */
export const FAVORITE_PREFIX = 'Favorite moment: ';

export type Recap = {
  done: { placeId: string; name: string }[];
  planned: number;
  topVoted: { placeId: string; name: string; yes: number }[];
  spent: number;
  /** Spent per person per day, so it compares with the Group Fit budget (which is per person per day). */
  perPersonPerDay: number;
  /** The daily budget range that worked for everyone, if 3+ people answered. */
  budget?: { min: number; max: number };
  budgetVerdict?: 'under' | 'within' | 'over';
  favorites: { userId: string; text: string; at: string }[];
};

export function buildRecap(trip: Trip): Recap {
  const name = (placeId: string) => trip.places.find((p) => p.id === placeId)?.name ?? 'Removed idea';
  const done = trip.itinerary.filter((i) => i.status === 'completed').map((i) => ({ placeId: i.placeId, name: name(i.placeId) }));
  const planned = trip.itinerary.filter((i) => i.status !== 'backup').length;

  const topVoted = trip.places
    .map((p) => ({ placeId: p.id, name: p.name, yes: trip.votes.filter((v) => v.placeId === p.id && v.choice === 'yes').length }))
    .filter((p) => p.yes > 0)
    .sort((a, b) => b.yes - a.yes || a.name.localeCompare(b.name))
    .slice(0, 3);

  const spent = tripTotal(trip.expenses);
  const days = Math.max(1, daysBetween(trip.startDate, trip.endDate).length);
  const people = Math.max(1, trip.members.length);
  const perPersonPerDay = Math.round((spent / people / days) * 100) / 100;

  const snap = buildSnapshot(trip);
  let budget: Recap['budget'];
  let budgetVerdict: Recap['budgetVerdict'];
  if (!snap.budget.hidden) {
    budget = snap.budget.hasOverlap ? { min: snap.budget.min, max: snap.budget.max } : { min: 0, max: snap.budget.ceiling };
    budgetVerdict = perPersonPerDay < budget.min ? 'under' : perPersonPerDay > budget.max ? 'over' : 'within';
  }

  const favorites = trip.messages
    .filter((m) => m.body.startsWith(FAVORITE_PREFIX))
    .map((m) => ({ userId: m.senderId, text: m.body.slice(FAVORITE_PREFIX.length), at: m.createdAt }));

  return { done, planned, topVoted, spent, perPersonPerDay, budget, budgetVerdict, favorites };
}
