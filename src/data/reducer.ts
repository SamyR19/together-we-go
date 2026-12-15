import { coverFor } from '@/domain/categories';
import type {
  AppState,
  Expense,
  ExpenseShare,
  ItemStatus,
  Place,
  Preferences,
  Trip,
  TripUpdate,
  VoteChoice,
} from '@/domain/types';
import { moveToDay, swapInBackup } from '@/services/itinerary';
import { formatWindow } from '@/services/time';

import { newId, newJoinCode } from './ids';

/**
 * Every change to the app's data goes through this one function.
 * It's "pure": same input, same output, no side effects. That makes
 * it easy to test, and later we can send the same actions to Supabase.
 */
export type Action =
  | { type: 'hydrate'; state: AppState }
  | { type: 'createTrip'; trip: { title: string; destination: string; startDate: string; endDate: string; cover: string }; id: string }
  | { type: 'updateTrip'; tripId: string; trip: { title: string; destination: string; startDate: string; endDate: string; cover: string } }
  | { type: 'savePreferences'; tripId: string; prefs: Omit<Preferences, 'userId'> }
  | { type: 'addPlace'; tripId: string; place: Omit<Place, 'id' | 'createdAt' | 'submittedBy'>; id: string }
  | { type: 'removePlace'; tripId: string; placeId: string }
  | { type: 'vote'; tripId: string; placeId: string; choice: VoteChoice | null }
  | { type: 'addToPlan'; tripId: string; placeId: string; start: string; end: string; status: ItemStatus; backupForId?: string }
  | { type: 'setItemStatus'; tripId: string; itemId: string; status: ItemStatus }
  | { type: 'removeItem'; tripId: string; itemId: string }
  | { type: 'moveItem'; tripId: string; itemId: string; day: string }
  | { type: 'swapBackup'; tripId: string; backupId: string }
  | { type: 'addExpense'; tripId: string; expense: Omit<Expense, 'id' | 'createdAt'> }
  | { type: 'settleShare'; tripId: string; expenseId: string; userId: string }
  | { type: 'settleBetween'; tripId: string; from: string; to: string }
  | { type: 'sendMessage'; tripId: string; body: string; linkedPlaceId?: string }
  | { type: 'linkMessage'; tripId: string; messageId: string; placeId?: string; itemId?: string }
  | { type: 'pinMessage'; tripId: string; messageId: string; pinned: boolean }
  | { type: 'leaveTrip'; tripId: string };

const now = () => new Date().toISOString().slice(0, 19);

function update(kind: TripUpdate['kind'], summary: string): TripUpdate {
  return { id: newId('u'), kind, summary, createdAt: now() };
}

function editTrip(state: AppState, tripId: string, fn: (t: Trip) => Trip): AppState {
  return { ...state, trips: state.trips.map((t) => (t.id === tripId ? fn(t) : t)) };
}

export class JoinError extends Error {}

export function reducer(state: AppState, action: Action): AppState {
  const me = state.meId;
  const myName = state.people[me]?.name ?? 'You';

  switch (action.type) {
    case 'hydrate':
      // Saved data from older versions stored an emoji in "coverEmoji".
      return {
        ...action.state,
        trips: action.state.trips.map((t) => {
          const old = t as Trip & { coverEmoji?: string };
          return { ...t, cover: coverFor(old.cover ?? old.coverEmoji).id };
        }),
      };

    case 'createTrip': {
      const trip: Trip = {
        id: action.id,
        ...action.trip,
        currency: 'USD',
        joinCode: newJoinCode(),
        members: [{ userId: me, role: 'organizer', groupFitDone: false }],
        preferences: [],
        places: [],
        votes: [],
        itinerary: [],
        expenses: [],
        messages: [],
        updates: [],
        createdAt: now(),
      };
      return { ...state, trips: [trip, ...state.trips] };
    }

    case 'updateTrip':
      // Organizers fix the name, place, dates, or cover (US-01).
      return editTrip(state, action.tripId, (t) => ({ ...t, ...action.trip }));

    case 'savePreferences':
      return editTrip(state, action.tripId, (t) => ({
        ...t,
        preferences: [...t.preferences.filter((p) => p.userId !== me), { ...action.prefs, userId: me }],
        members: t.members.map((m) => (m.userId === me ? { ...m, groupFitDone: true } : m)),
      }));

    case 'addPlace':
      return editTrip(state, action.tripId, (t) => ({
        ...t,
        places: [{ ...action.place, id: action.id, submittedBy: me, createdAt: now() }, ...t.places],
        updates: [update('new_idea', `${myName} added ${action.place.name}.`), ...t.updates],
      }));

    case 'removePlace':
      return editTrip(state, action.tripId, (t) => ({
        ...t,
        places: t.places.filter((p) => p.id !== action.placeId),
        votes: t.votes.filter((v) => v.placeId !== action.placeId),
        itinerary: t.itinerary.filter((i) => i.placeId !== action.placeId),
      }));

    case 'vote':
      return editTrip(state, action.tripId, (t) => {
        const others = t.votes.filter((v) => !(v.placeId === action.placeId && v.userId === me));
        return {
          ...t,
          votes: action.choice ? [...others, { placeId: action.placeId, userId: me, choice: action.choice }] : others,
        };
      });

    case 'addToPlan':
      return editTrip(state, action.tripId, (t) => {
        const place = t.places.find((p) => p.id === action.placeId);
        const name = place?.name ?? 'An idea';
        const kind = action.status === 'backup' ? 'as a backup' : action.status === 'confirmed' ? 'as confirmed' : 'as flexible';
        return {
          ...t,
          itinerary: [
            ...t.itinerary,
            { id: newId('i'), placeId: action.placeId, start: action.start, end: action.end, status: action.status, backupForId: action.backupForId },
          ],
          updates: [update('decision', `${name} was added to the plan.`), ...t.updates],
          // US-19: decisions also show up in Trip Chat, linked to the idea, so nobody misses them.
          messages: [
            ...t.messages,
            {
              id: newId('m'),
              senderId: me,
              body: `Added ${name} to the plan ${kind}: ${formatWindow(action.start, action.end)}.`,
              createdAt: now(),
              linkedPlaceId: action.placeId,
            },
          ],
        };
      });

    case 'setItemStatus':
      return editTrip(state, action.tripId, (t) => ({
        ...t,
        itinerary: t.itinerary.map((i) => (i.id === action.itemId ? { ...i, status: action.status } : i)),
      }));

    case 'moveItem':
      // The item and its backup move together, keeping their times.
      return editTrip(state, action.tripId, (t) => ({
        ...t,
        itinerary: t.itinerary.map((i) => (i.id === action.itemId || i.backupForId === action.itemId ? { ...i, ...moveToDay(i, action.day) } : i)),
      }));

    case 'removeItem':
      return editTrip(state, action.tripId, (t) => ({
        ...t,
        itinerary: t.itinerary
          .filter((i) => i.id !== action.itemId)
          .map((i) => (i.backupForId === action.itemId ? { ...i, backupForId: undefined, status: 'flexible' } : i)),
      }));

    case 'swapBackup':
      return editTrip(state, action.tripId, (t) => {
        const backup = t.itinerary.find((i) => i.id === action.backupId);
        const original = t.itinerary.find((i) => i.id === backup?.backupForId);
        const name = (id?: string) => t.places.find((p) => p.id === id)?.name ?? 'Plan';
        return {
          ...t,
          itinerary: swapInBackup(t.itinerary, action.backupId),
          updates: [
            update('backup_swap', `${name(original?.placeId)} moved to backup. ${name(backup?.placeId)} is on.`),
            ...t.updates,
          ],
        };
      });

    case 'addExpense':
      return editTrip(state, action.tripId, (t) => ({
        ...t,
        expenses: [{ ...action.expense, id: newId('e'), createdAt: now() }, ...t.expenses],
      }));

    case 'settleShare':
      return editTrip(state, action.tripId, (t) => ({
        ...t,
        expenses: t.expenses.map((e) =>
          e.id !== action.expenseId
            ? e
            : { ...e, shares: e.shares.map((s) => (s.userId === action.userId ? { ...s, settled: true } : s)) },
        ),
      }));

    case 'settleBetween':
      // Mark every unpaid share between these two people as paid.
      return editTrip(state, action.tripId, (t) => ({
        ...t,
        expenses: t.expenses.map((e) => {
          const relevant = (s: ExpenseShare) =>
            (e.payerId === action.to && s.userId === action.from) || (e.payerId === action.from && s.userId === action.to);
          return { ...e, shares: e.shares.map((s) => (relevant(s) ? { ...s, settled: true } : s)) };
        }),
      }));

    case 'sendMessage':
      return editTrip(state, action.tripId, (t) => ({
        ...t,
        messages: [
          ...t.messages,
          { id: newId('m'), senderId: me, body: action.body.trim(), createdAt: now(), linkedPlaceId: action.linkedPlaceId },
        ],
      }));

    case 'linkMessage':
      // One link at a time: an idea, a plan item, or nothing.
      return editTrip(state, action.tripId, (t) => ({
        ...t,
        messages: t.messages.map((m) =>
          m.id === action.messageId ? { ...m, linkedPlaceId: action.itemId ? undefined : action.placeId, linkedItemId: action.itemId } : m,
        ),
      }));

    case 'pinMessage':
      return editTrip(state, action.tripId, (t) => ({
        ...t,
        messages: t.messages.map((m) => (m.id === action.messageId ? { ...m, pinned: action.pinned } : m)),
      }));

    case 'leaveTrip':
      // Leaving removes the trip from your phone, including your private answers.
      return { ...state, trips: state.trips.filter((t) => t.id !== action.tripId) };

    default:
      return state;
  }
}
