import type { SupabaseClient } from '@supabase/supabase-js';

import type { Action } from '@/data/reducer';
import type { AppState, ItineraryItem, Message, Trip } from '@/domain/types';
import type { Database } from '@/types/database';

import { friendlyError } from '@/services/errors';

import { toDbTime } from './rows';

type Client = SupabaseClient<Database>;

/** Stops with a friendly message if the database said no. */
async function run(what: string, query: PromiseLike<{ error: { message: string } | null }>) {
  const { error } = await query;
  if (error) throw new Error(`Couldn't ${what}. ${friendlyError(error.message)}`);
}

const tripOf = (state: AppState, id: string) => state.trips.find((t) => t.id === id);
const byId = <T extends { id: string }>(list: T[]) => new Map(list.map((x) => [x.id, x]));

/** Update kinds the database accepts ("new_idea" is demo-only). */
const DB_UPDATE_KINDS = new Set(['decision', 'backup_swap', 'time_change', 'new_member']);

/**
 * SAVES ONE CHANGE TO THE DATABASE.
 *
 * The screen already showed the change right away (`after`). Here we
 * compare `before` and `after` and send only what changed. New things
 * keep the id they got on this phone, so nothing jumps around.
 *
 * If anything fails, it throws. The store then shows a message and
 * downloads the real data again, so the phone never lies.
 */
export async function pushAction(client: Client, userId: string, action: Action, before: AppState, after: AppState): Promise<void> {
  switch (action.type) {
    case 'hydrate':
      return;

    case 'createTrip': {
      const t = action.trip;
      await run(
        'create the trip',
        client.from('trips').insert({ id: action.id, title: t.title.trim(), destination: t.destination.trim() || null, start_date: t.startDate || null, end_date: t.endDate || null, cover: t.cover }),
      );
      return;
    }

    case 'updateTrip': {
      const t = action.trip;
      await run(
        'save the trip details',
        client
          .from('trips')
          .update({ title: t.title.trim(), destination: t.destination.trim() || null, start_date: t.startDate || null, end_date: t.endDate || null, cover: t.cover })
          .eq('id', action.tripId),
      );
      return;
    }

    case 'leaveTrip':
      // Marking yourself "left" also deletes your private Group Fit answers (a database rule).
      await run('leave the trip', client.from('trip_members').update({ join_status: 'left' }).eq('trip_id', action.tripId).eq('user_id', userId));
      return;

    case 'savePreferences': {
      const p = action.prefs;
      await run(
        'save your Group Fit answers',
        client.from('preferences').upsert(
          { trip_id: action.tripId, user_id: userId, budget_min: p.budgetMin, budget_max: p.budgetMax, interests: p.interests, pace: p.pace, hard_nos: p.hardNos },
          { onConflict: 'trip_id,user_id' },
        ),
      );
      await run('save your free times', client.from('availability').delete().eq('trip_id', action.tripId).eq('user_id', userId));
      if (p.availability.length > 0) {
        await run(
          'save your free times',
          client.from('availability').insert(
            // "exact" so the group can find times that overlap. Budgets and "no" lists stay private.
            p.availability.map((w) => ({ trip_id: action.tripId, user_id: userId, window_start: toDbTime(w.start), window_end: toDbTime(w.end), visibility: 'exact' })),
          ),
        );
      }
      await run('mark Group Fit as done', client.from('trip_members').update({ group_fit_done: true }).eq('trip_id', action.tripId).eq('user_id', userId));
      return;
    }

    case 'vote':
      await pushVote(client, userId, action.tripId, action.placeId, action.choice);
      return;

    case 'addExpense': {
      const e = action.expense;
      await run(
        'save the cost',
        client.rpc('save_expense', {
          p_trip_id: action.tripId,
          p_title: e.title.trim(),
          p_amount: e.amount,
          p_shares: e.shares.map((s) => ({ user_id: s.userId, amount: s.amount })),
          p_payer_id: e.payerId,
          p_category: e.category,
          p_split_type: e.splitType,
        }),
      );
      return;
    }

    default: {
      // Everything else: compare the trip before and after, then save the differences.
      const b = tripOf(before, action.tripId);
      const a = tripOf(after, action.tripId);
      if (b && a) await pushTripDiff(client, b, a);
    }
  }
}

/** Sends the differences between two versions of one trip. */
export async function pushTripDiff(client: Client, b: Trip, a: Trip): Promise<void> {
  const tripId = a.id;

  // Ideas
  const oldPlaces = byId(b.places);
  const newPlaces = byId(a.places);
  for (const p of a.places) {
    if (oldPlaces.has(p.id)) continue;
    await run(
      'save the idea',
      client.from('saved_places').insert({
        id: p.id,
        trip_id: tripId,
        name: p.name.trim(),
        category: p.category,
        address: p.address ?? null,
        lat: p.lat ?? null,
        lng: p.lng ?? null,
        est_cost_per_person: p.costPerPerson,
        est_duration_min: p.durationMin > 0 ? p.durationMin : null,
        tags: p.tags,
        source_url: p.sourceUrl && /^https?:\/\//i.test(p.sourceUrl) ? p.sourceUrl : null,
        source_type: p.sourceType,
        notes: p.notes ?? null,
      }),
    );
  }

  // The plan: add new items (main ones before backups), update changed ones, remove deleted ones.
  const oldItems = byId(b.itinerary);
  const added = a.itinerary.filter((i) => !oldItems.has(i.id)).sort((x, y) => Number(!!x.backupForId) - Number(!!y.backupForId));
  for (const i of added) await run('add it to the plan', client.from('itinerary_items').insert(itemRow(tripId, i)));
  for (const i of a.itinerary) {
    const old = oldItems.get(i.id);
    if (old && (old.status !== i.status || old.backupForId !== i.backupForId || old.start !== i.start || old.end !== i.end)) {
      await run(
        'update the plan',
        client
          .from('itinerary_items')
          .update({ status: i.status, backup_for_id: i.backupForId ?? null, day: i.start.slice(0, 10), window_start: toDbTime(i.start), window_end: toDbTime(i.end) })
          .eq('id', i.id),
      );
    }
  }
  const newItemIds = new Set(a.itinerary.map((i) => i.id));
  const removedItems = b.itinerary.filter((i) => !newItemIds.has(i.id)).map((i) => i.id);
  if (removedItems.length) await run('remove it from the plan', client.from('itinerary_items').delete().in('id', removedItems));

  const removedPlaces = b.places.filter((p) => !newPlaces.has(p.id)).map((p) => p.id);
  if (removedPlaces.length) await run('remove the idea', client.from('saved_places').delete().in('id', removedPlaces));

  // Paying someone back: shares that just turned "settled"
  const oldExpenses = byId(b.expenses);
  for (const e of a.expenses) {
    const old = oldExpenses.get(e.id);
    if (!old) continue;
    for (const s of e.shares) {
      const was = old.shares.find((x) => x.userId === s.userId);
      if (s.settled && was && !was.settled) {
        await run('mark it as paid', client.from('expense_shares').update({ settled: true }).eq('expense_id', e.id).eq('user_id', s.userId));
      }
    }
  }

  // Chat and "what changed" notes
  const oldMessages = new Map(b.messages.map((m) => [m.id, m]));
  for (const m of a.messages) {
    const link = messageLinkColumns(m);
    const before = oldMessages.get(m.id);
    if (!before) {
      await run('send the message', client.from('messages').insert({ id: m.id, trip_id: tripId, body: m.body, ...link, pinned: !!m.pinned }));
      continue;
    }
    const oldLink = messageLinkColumns(before);
    if (oldLink.linked_type !== link.linked_type || oldLink.linked_id !== link.linked_id) {
      await run('link the message', client.from('messages').update(link).eq('id', m.id));
    }
    if (!!before.pinned !== !!m.pinned) {
      await run(m.pinned ? 'pin the message' : 'unpin the message', client.from('messages').update({ pinned: !!m.pinned }).eq('id', m.id));
    }
  }
  const oldUpdates = new Set(b.updates.map((u) => u.id));
  for (const u of a.updates) {
    if (oldUpdates.has(u.id) || !DB_UPDATE_KINDS.has(u.kind)) continue;
    await run('post the update', client.from('trip_updates').insert({ id: u.id, trip_id: tripId, kind: u.kind, summary: u.summary.slice(0, 280) }));
  }
}

function itemRow(tripId: string, i: ItineraryItem) {
  return {
    id: i.id,
    trip_id: tripId,
    place_id: i.placeId,
    day: i.start.slice(0, 10),
    window_start: toDbTime(i.start),
    window_end: toDbTime(i.end),
    status: i.status,
    backup_for_id: i.backupForId ?? null,
    notes: i.notes ?? null,
  };
}

/**
 * Votes in the database belong to a "poll option". Each trip gets one
 * poll called "Ideas", and each idea gets an option in it the first time
 * someone votes. Then we save (or clear) your vote on that option.
 */
async function pushVote(client: Client, userId: string, tripId: string, placeId: string, choice: 'yes' | 'maybe' | 'no' | null) {
  const optionIds = await optionIdsFor(client, tripId, placeId);
  if (choice === null) {
    if (optionIds.length) await run('clear your vote', client.from('votes').delete().eq('user_id', userId).in('option_id', optionIds));
    return;
  }
  let optionId = optionIds[0];
  if (!optionId) {
    const pollId = await ideasPoll(client, tripId);
    const { data, error } = await client.from('poll_options').insert({ poll_id: pollId, place_id: placeId }).select('id').single();
    if (error || !data) throw new Error(`Couldn't save your vote. ${error?.message ?? ''}`);
    optionId = data.id;
  }
  // Clear any vote on a duplicate option first, so there's only one vote per idea.
  const others = optionIds.filter((id) => id !== optionId);
  if (others.length) await run('save your vote', client.from('votes').delete().eq('user_id', userId).in('option_id', others));
  await run('save your vote', client.from('votes').upsert({ option_id: optionId, user_id: userId, choice }, { onConflict: 'option_id,user_id' }));
}

async function optionIdsFor(client: Client, tripId: string, placeId: string): Promise<string[]> {
  const { data: polls, error } = await client.from('polls').select('id').eq('trip_id', tripId);
  if (error) throw new Error(`Couldn't save your vote. ${error.message}`);
  if (!polls?.length) return [];
  const { data, error: err2 } = await client.from('poll_options').select('id').eq('place_id', placeId).in('poll_id', polls.map((p) => p.id));
  if (err2) throw new Error(`Couldn't save your vote. ${err2.message}`);
  return (data ?? []).map((o) => o.id);
}

async function ideasPoll(client: Client, tripId: string): Promise<string> {
  const { data: existing } = await client.from('polls').select('id').eq('trip_id', tripId).order('created_at').limit(1);
  if (existing?.[0]) return existing[0].id;
  const { data, error } = await client.from('polls').insert({ trip_id: tripId, title: 'Ideas' }).select('id').single();
  if (error || !data) throw new Error(`Couldn't save your vote. ${error?.message ?? ''}`);
  return data.id;
}

/** Join with a 6-character code. Returns the trip's id, or a message to show. */
export async function joinTripByCode(client: Client, code: string): Promise<{ tripId?: string; error?: string }> {
  const { data, error } = await client.rpc('join_trip_by_code', { p_code: code });
  if (error) return { error: error.message.includes('match') ? "That code didn't match any trip. Check it with your organizer." : `Couldn't join. ${friendlyError(error.message)}` };
  return { tripId: data };
}

/** US-02: the organizer makes a new join code. The old one stops working right away. */
export async function newJoinCode(client: Client, tripId: string): Promise<{ code?: string; error?: string }> {
  const { data, error } = await client.rpc('regenerate_join_code', { p_trip_id: tripId });
  if (error) return { error: error.message.toLowerCase().includes('organizer') ? 'Only the organizer can make a new code.' : friendlyError(error.message) };
  return { code: data ?? undefined };
}

/**
 * "Set up your profile": save your name and avatar color. The color needs
 * the avatar_color column; if the database doesn't have it yet, the name
 * still saves and we say the color is only on this phone for now.
 */
export async function saveProfile(client: Client, userId: string, p: { name: string; color: string }): Promise<{ error?: string; colorSaved: boolean }> {
  const named = await client.from('profiles').update({ display_name: p.name.trim() }).eq('id', userId);
  if (named.error) return { error: friendlyError(named.error.message), colorSaved: false };
  const colored = await client.from('profiles').update({ avatar_color: p.color }).eq('id', userId);
  if (colored.error) {
    const missing = /avatar_color|column|schema cache/i.test(colored.error.message);
    return missing ? { colorSaved: false } : { error: friendlyError(colored.error.message), colorSaved: false };
  }
  return { colorSaved: true };
}

/** How a message's link is stored: linked_type + linked_id, both set or both empty. */
export function messageLinkColumns(m: Message): { linked_type: 'place' | 'item' | null; linked_id: string | null } {
  if (m.linkedItemId) return { linked_type: 'item', linked_id: m.linkedItemId };
  if (m.linkedPlaceId) return { linked_type: 'place', linked_id: m.linkedPlaceId };
  return { linked_type: null, linked_id: null };
}
