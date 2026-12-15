import type { Trip } from '@/domain/types';
import { balances, settleUp } from '@/services/expenses';
import { daysBetween } from '@/services/time';

/**
 * TRIP PLANNING PROGRESS.
 *
 * There is no separate "tasks" table. Every task below is worked out from
 * the trip's real data (members, Group Fit, ideas, votes, the plan, and
 * costs), so the progress bar moves on its own as the group plans. Nothing
 * is typed in by hand, and old trips need no changes.
 */

export type TaskId =
  | 'myGroupFit'
  | 'invite'
  | 'ideas'
  | 'myVotes'
  | 'everyoneFit'
  | 'lockPlan'
  | 'everyDay'
  | 'backup'
  | 'costs'
  | 'settle';

export type TaskRoute = 'groupFit' | 'people' | 'ideas' | 'plan' | 'wallet' | 'trip';

export type PlanTask = {
  id: TaskId;
  title: string;
  detail: string;
  done: boolean;
  /** Where tapping it goes. */
  route: TaskRoute;
  /** High = blocks the group (shown with a small dot). */
  priority: 'high' | 'normal';
};

export type TripStatus = 'planning' | 'upcoming' | 'inProgress' | 'completed';

export const STATUS_LABEL: Record<TripStatus, string> = {
  planning: 'Planning',
  upcoming: 'Upcoming',
  inProgress: 'In progress',
  completed: 'Completed',
};

/** The days of the trip, as YYYY-MM-DD. */
export function tripDays(trip: Trip): string[] {
  return trip.startDate && trip.endDate ? daysBetween(trip.startDate, trip.endDate) : [];
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;

/** Every planning task for this trip, in the order you should do them. */
export function planTasks(trip: Trip, meId: string): PlanTask[] {
  const me = trip.members.find((m) => m.userId === meId);
  const fitLeft = trip.members.filter((m) => !m.groupFitDone).length;
  const toVote = trip.places.filter((p) => !trip.votes.some((v) => v.placeId === p.id && v.userId === meId)).length;
  const live = trip.itinerary.filter((i) => i.status !== 'backup');
  const plannedDays = new Set(live.map((i) => i.start.slice(0, 10)));
  const days = tripDays(trip);
  const emptyDays = days.filter((d) => !plannedDays.has(d)).length;
  const owed = trip.expenses.length > 0 ? settleUp(balances(trip.expenses)).length : 0;

  return [
    {
      id: 'myGroupFit',
      title: 'Fill out Group Fit',
      detail: 'About 1 minute. Your budget stays private.',
      done: !me || me.groupFitDone,
      route: 'groupFit',
      priority: 'high',
    },
    {
      id: 'invite',
      title: 'Invite your group',
      detail: 'Share the join code so friends can plan with you.',
      done: trip.members.length >= 2,
      route: 'people',
      priority: 'high',
    },
    {
      id: 'ideas',
      title: trip.places.length === 0 ? 'Add the first idea' : `Save ${plural(3 - trip.places.length, 'more idea')}`,
      detail: 'Paste a TikTok, Instagram, or Maps link.',
      done: trip.places.length >= 3,
      route: 'ideas',
      priority: 'normal',
    },
    {
      id: 'myVotes',
      title: `Vote on ${plural(toVote, 'idea')}`,
      detail: 'Yes, Maybe, or Pass. It takes seconds.',
      done: trip.places.length > 0 && toVote === 0,
      route: 'ideas',
      priority: 'normal',
    },
    {
      id: 'everyoneFit',
      title: `Waiting on ${plural(fitLeft, 'Group Fit')}`,
      detail: 'Nudge friends in chat. Rankings get better with every answer.',
      done: fitLeft === 0,
      route: 'people',
      priority: 'normal',
    },
    {
      id: 'lockPlan',
      title: 'Lock in the first plan',
      detail: 'Add a top idea to the plan as Confirmed.',
      done: live.some((i) => i.status === 'confirmed' || i.status === 'completed'),
      route: 'plan',
      priority: 'high',
    },
    {
      id: 'everyDay',
      title: emptyDays > 0 ? `Plan ${plural(emptyDays, 'more day')}` : 'Plan every day',
      detail: 'Every day of the trip has at least one plan.',
      done: days.length > 0 && emptyDays === 0,
      route: 'plan',
      priority: 'normal',
    },
    {
      id: 'backup',
      title: 'Add a rainy-day backup',
      detail: 'One tap swaps it in if plans fall through.',
      done: trip.itinerary.some((i) => i.status === 'backup' || !!i.backupForId),
      route: 'plan',
      priority: 'normal',
    },
    {
      id: 'costs',
      title: 'Add the first cost',
      detail: 'Track who paid so splitting is easy later.',
      done: trip.expenses.length > 0,
      route: 'wallet',
      priority: 'normal',
    },
    {
      id: 'settle',
      title: owed > 0 ? `Settle ${plural(owed, 'payment')}` : 'Settle up',
      detail: 'The fewest payments to make everyone even.',
      done: trip.expenses.length > 0 && owed === 0,
      route: 'wallet',
      priority: 'normal',
    },
  ];
}

export type TripProgress = {
  tasks: PlanTask[];
  done: number;
  total: number;
  remaining: number;
  /** 0 to 100, rounded */
  percent: number;
  /** The most useful thing to do next, or undefined when all done. */
  next?: PlanTask;
};

export function tripProgress(trip: Trip, meId: string): TripProgress {
  const tasks = planTasks(trip, meId);
  const done = tasks.filter((t) => t.done).length;
  const total = tasks.length;
  return {
    tasks,
    done,
    total,
    remaining: total - done,
    percent: Math.round((done / total) * 100),
    next: tasks.find((t) => !t.done),
  };
}

/** YYYY-MM-DD for "today" on this phone. */
export function todayIso(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Planning: still deciding (no confirmed plan yet).
 * Upcoming: a plan is locked in and the trip hasn't started.
 * In progress: today is between the start and end dates.
 * Completed: the end date has passed.
 */
export function tripStatus(trip: Trip, today = todayIso()): TripStatus {
  if (trip.endDate && today > trip.endDate) return 'completed';
  if (trip.startDate && today >= trip.startDate) return 'inProgress';
  const locked = trip.itinerary.some((i) => i.status === 'confirmed' || i.status === 'completed');
  return locked ? 'upcoming' : 'planning';
}

/** Active = not finished yet. */
export const isActive = (trip: Trip, today = todayIso()) => tripStatus(trip, today) !== 'completed';

/** "In 12 days", "Tomorrow", "Day 2 of 3", or "Ended Mar 14". */
export function countdown(trip: Trip, today = todayIso()): string | undefined {
  if (!trip.startDate) return undefined;
  const ms = (a: string, b: string) => Math.round((new Date(`${a}T12:00:00`).getTime() - new Date(`${b}T12:00:00`).getTime()) / 86400000);
  const until = ms(trip.startDate, today);
  if (until > 1) return `In ${until} days`;
  if (until === 1) return 'Tomorrow';
  const days = tripDays(trip);
  const i = days.indexOf(today);
  if (i >= 0) return `Day ${i + 1} of ${days.length}`;
  return undefined;
}
