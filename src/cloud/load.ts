import type { SupabaseClient } from '@supabase/supabase-js';

import type { AppState } from '@/domain/types';
import type { Database, Json } from '@/types/database';

import { buildCloudState, type CloudRows } from './rows';

type Client = SupabaseClient<Database>;

/** Stops with a friendly message if the database said no. */
function check<T>(result: { data: T[] | null; error: { message: string } | null }, what: string): T[] {
  if (result.error) throw new Error(`Couldn't load ${what}: ${result.error.message}`);
  return result.data ?? [];
}

/**
 * DOWNLOADS EVERYTHING for the signed-in person: their trips and all
 * the ideas, votes, plans, costs, and messages inside them. The database's
 * security rules decide what comes back, so private answers never arrive.
 */
export async function loadCloudState(client: Client, userId: string, covers: Record<string, string>): Promise<AppState> {
  const [meRes, mineRes] = await Promise.all([
    client.from('profiles').select('*').eq('id', userId).maybeSingle(),
    client.from('trip_members').select('trip_id').eq('user_id', userId).eq('join_status', 'joined'),
  ]);
  if (meRes.error) throw new Error(`Couldn't load your profile: ${meRes.error.message}`);
  const me = meRes.data;
  const tripIds = check(mineRes, 'your trips').map((m) => m.trip_id);

  const empty: Omit<CloudRows, 'me' | 'covers'> = {
    trips: [],
    members: [],
    profiles: [],
    places: [],
    polls: [],
    options: [],
    votes: [],
    items: [],
    expenses: [],
    messages: [],
    updates: [],
    myPreferences: [],
    availability: [],
    summaries: {},
  };
  if (tripIds.length === 0) return buildCloudState(userId, { ...empty, me, covers });

  const [trips, members, places, polls, items, expenses, messages, updates, myPreferences, availability] = await Promise.all([
    client.from('trips').select('*').in('id', tripIds).then((r) => check(r, 'trips')),
    client.from('trip_members').select('*').in('trip_id', tripIds).then((r) => check(r, 'trip members')),
    client.from('saved_places').select('*').in('trip_id', tripIds).then((r) => check(r, 'ideas')),
    client.from('polls').select('id, trip_id').in('trip_id', tripIds).then((r) => check(r, 'votes')),
    client.from('itinerary_items').select('*').in('trip_id', tripIds).then((r) => check(r, 'the plan')),
    client.from('expenses').select('*, expense_shares(*)').in('trip_id', tripIds).then((r) => check(r, 'costs')),
    client.from('messages').select('*').in('trip_id', tripIds).order('created_at', { ascending: false }).limit(500).then((r) => check(r, 'chat')),
    client.from('trip_updates').select('*').in('trip_id', tripIds).order('created_at', { ascending: false }).limit(100).then((r) => check(r, 'updates')),
    client.from('preferences').select('*').eq('user_id', userId).in('trip_id', tripIds).then((r) => check(r, 'your Group Fit answers')),
    client.from('availability').select('*').in('trip_id', tripIds).then((r) => check(r, 'free times')),
  ]);

  const pollIds = polls.map((p) => p.id);
  const userIds = [...new Set(members.map((m) => m.user_id))];
  const [options, profiles, summaries] = await Promise.all([
    pollIds.length ? client.from('poll_options').select('id, poll_id, place_id').in('poll_id', pollIds).then((r) => check(r, 'votes')) : [],
    client.from('profiles').select('*').in('id', userIds).then((r) => check(r, 'people')),
    Promise.all(tripIds.map(async (id) => [id, (await client.rpc('get_group_fit_summary', { p_trip_id: id })).data ?? null] as const)),
  ]);
  const optionIds = options.map((o) => o.id);
  const votes = optionIds.length ? await client.from('votes').select('*').in('option_id', optionIds).then((r) => check(r, 'votes')) : [];

  return buildCloudState(userId, {
    me,
    trips,
    members,
    profiles,
    places,
    polls,
    options,
    votes,
    items,
    expenses,
    messages,
    updates,
    myPreferences,
    availability,
    summaries: Object.fromEntries(summaries) as Record<string, Json | null>,
    covers,
  });
}
