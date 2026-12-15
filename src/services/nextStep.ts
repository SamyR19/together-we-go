import type { Trip } from '@/domain/types';

export type NextStep = {
  kind: 'groupFit' | 'addIdeas' | 'vote' | 'plan' | 'settle' | 'done';
  title: string;
  detail: string;
};

/**
 * The ONE thing you should do next on a trip. Shown on the trip card and
 * the trip page, so nobody has to wonder "what now?".
 */
export function nextStep(trip: Trip, meId: string, owesMoney = false): NextStep {
  const me = trip.members.find((m) => m.userId === meId);
  if (me && !me.groupFitDone) return { kind: 'groupFit', title: 'Fill out Group Fit', detail: 'About 1 minute. Your budget stays private.' };
  if (trip.places.length === 0) return { kind: 'addIdeas', title: 'Add the first idea', detail: 'Paste a TikTok, Instagram, or Maps link.' };
  const toVote = trip.places.filter((p) => !trip.votes.some((v) => v.placeId === p.id && v.userId === meId)).length;
  if (toVote > 0) return { kind: 'vote', title: `Vote on ${toVote} idea${toVote === 1 ? '' : 's'}`, detail: 'Yes, Maybe, or Pass. It takes seconds.' };
  if (trip.itinerary.length === 0) return { kind: 'plan', title: 'Add the top ideas to the plan', detail: 'The ranked list shows what fits everyone.' };
  if (owesMoney) return { kind: 'settle', title: 'Settle up', detail: 'You owe someone money for this trip.' };
  return { kind: 'done', title: "You're all caught up", detail: 'Check the plan or chat with the group.' };
}

/**
 * Pick a color pair for a trip card, the same one every time for that trip.
 * The first color is dark enough for white text (4.5 : 1 or better; tested).
 */
export function tripGradient(tripId: string): [string, string] {
  const palettes: [string, string][] = [
    ['#1F63D0', '#7FC3FF'],
    ['#5536C9', '#B79CFF'],
    ['#B9431C', '#FFB37A'],
    ['#0B6F66', '#6FD9C4'],
    ['#A82A64', '#FF9DC6'],
  ];
  let h = 0;
  for (const ch of tripId) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return palettes[h % palettes.length];
}
