import type { PlaceCategory, Preferences, TimeWindow, Trip } from '@/domain/types';

import { formatWindow, fromMs, toMs } from './time';

/**
 * GROUP FIT SERVICE
 * Turns everyone's private answers into a group summary that never
 * shows one person's exact numbers.
 */

/** Budget numbers stay hidden until this many people answer (privacy). */
export const MIN_RESPONSES_FOR_BUDGET = 3;

export type SharedWindow = TimeWindow & {
  /** How many people are free during this whole window */
  freeCount: number;
};

/**
 * Finds times when people are free together, using a "sweep line":
 * walk through every start and end time in order and keep a running
 * count of how many people are free.
 *
 * Returns windows where at least `minPeople` are free, longest first.
 */
export function findSharedWindows(people: TimeWindow[][], minPeople: number): SharedWindow[] {
  const events: { t: number; delta: number }[] = [];
  for (const windows of people) {
    for (const w of mergeOwnWindows(windows)) {
      events.push({ t: toMs(w.start), delta: 1 }, { t: toMs(w.end), delta: -1 });
    }
  }
  // Ends before starts at the same moment, so touching windows don't count as overlap.
  events.sort((a, b) => a.t - b.t || a.delta - b.delta);

  const out: SharedWindow[] = [];
  let count = 0;
  for (let i = 0; i < events.length; i++) {
    count += events[i].delta;
    const next = events[i + 1];
    if (!next || next.t === events[i].t) continue;
    if (count >= minPeople) {
      const last = out[out.length - 1];
      if (last && toMs(last.end) === events[i].t && last.freeCount === count) {
        last.end = fromMs(next.t);
      } else {
        out.push({ start: fromMs(events[i].t), end: fromMs(next.t), freeCount: count });
      }
    }
  }
  return out.sort((a, b) => b.freeCount - a.freeCount || length(b) - length(a));
}

function length(w: TimeWindow) {
  return toMs(w.end) - toMs(w.start);
}

/** If one person enters overlapping windows, join them so they're not counted twice. */
function mergeOwnWindows(windows: TimeWindow[]): TimeWindow[] {
  const sorted = [...windows].sort((a, b) => toMs(a.start) - toMs(b.start));
  const merged: TimeWindow[] = [];
  for (const w of sorted) {
    const last = merged[merged.length - 1];
    if (last && toMs(w.start) <= toMs(last.end)) {
      if (toMs(w.end) > toMs(last.end)) last.end = w.end;
    } else {
      merged.push({ ...w });
    }
  }
  return merged;
}

export type BudgetSummary =
  | { hidden: true; responses: number }
  | {
      hidden: false;
      responses: number;
      /** The range that works for EVERYONE (highest minimum to lowest maximum) */
      min: number;
      max: number;
      hasOverlap: boolean;
      /** If there's no overlap, the lowest maximum: the ceiling we should respect */
      ceiling: number;
    };

export function summarizeBudget(prefs: Preferences[]): BudgetSummary {
  if (prefs.length < MIN_RESPONSES_FOR_BUDGET) return { hidden: true, responses: prefs.length };
  const min = Math.max(...prefs.map((p) => p.budgetMin));
  const max = Math.min(...prefs.map((p) => p.budgetMax));
  return { hidden: false, responses: prefs.length, min, max, hasOverlap: min <= max, ceiling: max };
}

export type GroupSnapshot = {
  memberCount: number;
  responses: number;
  budget: BudgetSummary;
  bestWindows: SharedWindow[];
  interestCounts: Partial<Record<PlaceCategory, number>>;
  paceCounts: Record<'relaxed' | 'balanced' | 'busy', number>;
  /** Combined "no" tags, no names attached */
  groupHardNos: string[];
  /** Plain-English summary lines for the Group Snapshot card */
  headlines: string[];
};

export function buildSnapshot(trip: Trip): GroupSnapshot {
  if (trip.cloud) return buildCloudSnapshot(trip);
  const prefs = trip.preferences.filter((p) => trip.members.some((m) => m.userId === p.userId));
  const memberCount = trip.members.length;
  const responses = prefs.length;
  const budget = summarizeBudget(prefs);

  const interestCounts: Partial<Record<PlaceCategory, number>> = {};
  for (const p of prefs) for (const i of p.interests) interestCounts[i] = (interestCounts[i] ?? 0) + 1;

  const paceCounts = { relaxed: 0, balanced: 0, busy: 0 };
  for (const p of prefs) paceCounts[p.pace]++;

  const groupHardNos = [...new Set(prefs.flatMap((p) => p.hardNos.map((h) => h.toLowerCase())))].sort();
  return finishSnapshot(memberCount, responses, budget, prefs.map((p) => p.availability), interestCounts, paceCounts, groupHardNos);
}

/**
 * A synced trip: other people's answers never reach this phone. The
 * database sends a summary (totals and ranges), plus everyone's free times.
 */
function buildCloudSnapshot(trip: Trip): GroupSnapshot {
  const { summary, sharedAvailability } = trip.cloud!;
  const budget: BudgetSummary =
    summary.budgetHidden || summary.budgetMin === undefined || summary.budgetMax === undefined
      ? { hidden: true, responses: summary.responses }
      : {
          hidden: false,
          responses: summary.responses,
          min: summary.budgetMin,
          max: summary.budgetMax,
          hasOverlap: summary.budgetHasOverlap ?? summary.budgetMin <= summary.budgetMax,
          ceiling: summary.budgetMax,
        };
  const windows = Object.values(sharedAvailability).filter((w) => w.length > 0);
  return finishSnapshot(
    Math.max(summary.memberCount, trip.members.length),
    summary.responses,
    budget,
    windows,
    summary.interestCounts,
    summary.paceCounts,
    [...summary.groupHardNos].map((h) => h.toLowerCase()).sort(),
  );
}

function finishSnapshot(
  memberCount: number,
  responses: number,
  budget: BudgetSummary,
  availability: TimeWindow[][],
  interestCounts: Partial<Record<PlaceCategory, number>>,
  paceCounts: Record<'relaxed' | 'balanced' | 'busy', number>,
  groupHardNos: string[],
): GroupSnapshot {
  const answered = Math.max(1, availability.length);
  const everyone = findSharedWindows(availability, answered);
  const most = availability.length >= 3 ? findSharedWindows(availability, availability.length - 1) : [];
  const bestWindows = everyone.length > 0 ? everyone : most;

  const headlines: string[] = [];
  if (responses === 0) {
    headlines.push('Nobody has filled out Group Fit yet.');
  } else {
    if (everyone.length > 0) {
      headlines.push(`Everyone who answered is free ${formatWindow(everyone[0].start, everyone[0].end)}.`);
    } else if (most.length > 0) {
      headlines.push(`Most of you are free ${formatWindow(most[0].start, most[0].end)}.`);
    } else {
      headlines.push('No time works for everyone yet. Try adding more free times.');
    }
    if (budget.hidden) {
      headlines.push(`Budget stays hidden until ${MIN_RESPONSES_FOR_BUDGET} people answer (privacy).`);
    } else if (budget.hasOverlap) {
      headlines.push(`A budget of $${budget.min} to $${budget.max} per person per day works for everyone.`);
    } else {
      headlines.push(`Budgets don't fully overlap. Keeping plans under $${budget.ceiling} per person is safest.`);
    }
    const topPace = (Object.entries(paceCounts) as [string, number][]).sort((a, b) => b[1] - a[1])[0];
    headlines.push(`Most people want a ${topPace[0]} pace.`);
  }

  return { memberCount, responses, budget, bestWindows, interestCounts, paceCounts, groupHardNos, headlines };
}
