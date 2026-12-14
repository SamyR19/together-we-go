import type { Place, Trip, Vote } from '@/domain/types';

import { buildSnapshot, type GroupSnapshot } from './groupFit';
import { toMs } from './time';

/**
 * DECISION SERVICE
 * Scores each idea from 0 to 100 and writes a plain "why" sentence.
 * The weights come from docs/04-architecture.md. They're our best
 * guess, not science, and we say so to judges.
 */
export const WEIGHTS = {
  schedule: 35,
  budget: 25,
  votes: 20,
  practical: 10,
  fairness: 10,
} as const;

export type ScoreParts = Record<keyof typeof WEIGHTS, number>;

export type ScoredOption = {
  place: Place;
  /** 0 to 100, or null if it doesn't fit at all */
  score: number | null;
  parts: ScoreParts;
  excludedReason?: string;
  why: string;
  tradeOff?: string;
  tally: { yes: number; maybe: number; no: number; voted: number };
};

export function tallyVotes(votes: Vote[], placeId: string) {
  const mine = votes.filter((v) => v.placeId === placeId);
  return {
    yes: mine.filter((v) => v.choice === 'yes').length,
    maybe: mine.filter((v) => v.choice === 'maybe').length,
    no: mine.filter((v) => v.choice === 'no').length,
    voted: mine.length,
  };
}

const LABELS: Record<keyof typeof WEIGHTS, string> = {
  schedule: 'fits when people are free',
  budget: 'fits the group budget',
  votes: 'the group voted for it',
  practical: 'it is quick and easy to fit in',
  fairness: 'it matches what people said they like',
};

export function scoreOption(place: Place, votes: Vote[], snap: GroupSnapshot): ScoredOption {
  const tally = tallyVotes(votes, place.id);
  const members = Math.max(1, snap.memberCount);

  // 1. Hard filters: these knock an option out completely.
  const tags = place.tags.map((t) => t.toLowerCase());
  const brokenNo = snap.groupHardNos.find((no) => tags.includes(no));
  const zero: ScoreParts = { schedule: 0, budget: 0, votes: 0, practical: 0, fairness: 0 };
  if (brokenNo) {
    return {
      place,
      score: null,
      parts: zero,
      tally,
      excludedReason: `Someone in the group said "no" to ${brokenNo}.`,
      why: "Doesn't fit: it breaks a group hard no.",
    };
  }
  if (!snap.budget.hidden && place.costPerPerson > snap.budget.ceiling) {
    return {
      place,
      score: null,
      parts: zero,
      tally,
      excludedReason: `Costs $${place.costPerPerson}, over the group's $${snap.budget.ceiling} ceiling.`,
      why: "Doesn't fit: it's over the budget ceiling.",
    };
  }

  // 2. Each part is a number from 0 to 1.
  const longestFree = snap.bestWindows.reduce(
    (best, w) => Math.max(best, (toMs(w.end) - toMs(w.start)) / 60000),
    0,
  );
  const schedule = snap.responses === 0 ? 0.5 : Math.min(1, longestFree / Math.max(1, place.durationMin));

  let budget = 0.5;
  if (!snap.budget.hidden) {
    const { min, ceiling } = snap.budget;
    budget =
      place.costPerPerson <= min
        ? 1
        : 1 - 0.4 * ((place.costPerPerson - min) / Math.max(1, ceiling - min));
  }

  const voteScore = (tally.yes + 0.5 * tally.maybe) / members;
  const practical = place.durationMin <= 180 ? 1 : 180 / place.durationMin;
  const fairness = snap.responses === 0 ? 0.5 : (snap.interestCounts[place.category] ?? 0) / snap.responses;

  const parts: ScoreParts = { schedule, budget, votes: voteScore, practical, fairness };
  const score = Math.round(
    (Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).reduce((sum, k) => sum + parts[k] * WEIGHTS[k], 0),
  );

  // 3. The "why": the two strongest reasons, plus the weakest as a trade-off.
  const ranked = (Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).sort(
    (a, b) => parts[b] * WEIGHTS[b] - parts[a] * WEIGHTS[a],
  );
  const why = `Ranked high because ${LABELS[ranked[0]]} and ${LABELS[ranked[1]]}.`;
  const weakest = (Object.keys(parts) as (keyof ScoreParts)[]).sort((a, b) => parts[a] - parts[b])[0];
  const tradeOff = parts[weakest] < 0.5 ? tradeOffText(weakest, place, tally) : undefined;

  return { place, score, parts, tally, why, tradeOff };
}

function tradeOffText(part: keyof ScoreParts, place: Place, tally: ScoredOption['tally']): string {
  switch (part) {
    case 'schedule':
      return `Takes ${Math.round(place.durationMin / 60)} hours, longer than most shared free time.`;
    case 'budget':
      return `On the pricey side at $${place.costPerPerson} per person.`;
    case 'votes':
      return tally.voted === 0 ? 'Nobody has voted yet.' : 'Not many yes votes so far.';
    case 'practical':
      return 'It takes a big chunk of the day.';
    case 'fairness':
      return 'Only a few people listed this kind of thing as an interest.';
  }
}

/**
 * Ranks ideas. Ties are broken the same way every time, so it's fair
 * and easy to explain: more "yes" votes, then cheaper, then A to Z.
 */
export function rankOptions(trip: Trip): { fits: ScoredOption[]; doesNotFit: ScoredOption[] } {
  const snap = buildSnapshot(trip);
  const scored = trip.places.map((p) => scoreOption(p, trip.votes, snap));
  const fits = scored
    .filter((s) => s.score !== null)
    .sort(
      (a, b) =>
        (b.score ?? 0) - (a.score ?? 0) ||
        b.tally.yes - a.tally.yes ||
        a.place.costPerPerson - b.place.costPerPerson ||
        a.place.name.localeCompare(b.place.name),
    );
  const doesNotFit = scored.filter((s) => s.score === null);
  return { fits, doesNotFit };
}

/** True when the top two options have the same score and yes votes. */
export function isTie(fits: ScoredOption[]): boolean {
  return fits.length >= 2 && fits[0].score === fits[1].score && fits[0].tally.yes === fits[1].tally.yes;
}

/** US-18: how close the top two must be (in points out of 100) to count as a tie. */
export const TIE_POINTS = 5;

/**
 * The ideas still in the running when the top is too close to call:
 * every idea within 5 points of #1 (up to 4). Empty when there's a clear winner.
 */
export function tieContenders(fits: ScoredOption[]): ScoredOption[] {
  if (fits.length < 2) return [];
  const best = fits[0].score ?? 0;
  const close = fits.filter((o) => best - (o.score ?? 0) <= TIE_POINTS).slice(0, 4);
  return close.length >= 2 ? close : [];
}

/** The wheel only includes ideas that nobody voted "Not for me" on. */
export function wheelOptions(contenders: ScoredOption[]): ScoredOption[] {
  return contenders.filter((o) => o.tally.no === 0);
}

/** Picks one at random. `random` is passed in so tests can check it. */
export function spinWheel<T>(options: T[], random: () => number = Math.random): T | undefined {
  if (options.length === 0) return undefined;
  return options[Math.min(options.length - 1, Math.floor(random() * options.length))];
}
