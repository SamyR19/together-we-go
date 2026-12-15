import { reducer } from '@/data/reducer';
import { friendlyAuthError, tokensFromUrl } from '@/data/authHelpers';
import type { AppState } from '@/domain/types';
import { buildSnapshot } from '@/services/groupFit';
import { validateEmail, validateName, validatePassword } from '@/services/validation';

import { buildCloudState, defaultCover, fromDbTime, parseSummary, toDbTime, type CloudRows } from '../rows';
import { newJoinCode, pushAction } from '../sync';

const ME = '11111111-1111-4111-8111-111111111111';
const AMY = '22222222-2222-4222-8222-222222222222';
const BEN = '33333333-3333-4333-8333-333333333333';
const TRIP = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';
const PLACE = 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb';
const T0 = '2026-12-01T10:00:00+00:00';

function rows(over: Partial<CloudRows> = {}): CloudRows {
  return {
    me: { id: ME, display_name: 'Sam', avatar_url: null, created_at: T0 },
    trips: [{ id: TRIP, title: 'Chicago', destination: 'Chicago, IL', start_date: '2027-03-12', end_date: '2027-03-14', owner_id: ME, currency: 'USD', join_code: 'ABC234', created_at: T0, cover: null, cover_photo_path: null }],
    members: [
      { trip_id: TRIP, user_id: ME, role: 'organizer', join_status: 'joined', privacy_settings: {}, group_fit_done: true, joined_at: T0, archived_at: null, invited_by: null },
      { trip_id: TRIP, user_id: AMY, role: 'member', join_status: 'joined', privacy_settings: {}, group_fit_done: false, joined_at: T0, archived_at: null, invited_by: null },
      { trip_id: TRIP, user_id: BEN, role: 'member', join_status: 'left', privacy_settings: {}, group_fit_done: true, joined_at: T0, archived_at: null, invited_by: null },
    ],
    profiles: [
      { id: ME, display_name: 'Sam', avatar_url: null, created_at: T0 },
      { id: AMY, display_name: 'Amy', avatar_url: null, created_at: T0 },
    ],
    places: [
      {
        id: PLACE, trip_id: TRIP, submitted_by: AMY, name: 'Art Institute', address: null, lat: 41.88, lng: -87.62, source_url: null, source_type: 'maps',
        image_url: null, est_cost_per_person: 32, est_duration_min: 120, category: 'museum', tags: ['indoor'], notes: null, confirmed_by_user: false, created_at: T0,
      },
    ],
    polls: [{ id: 'poll1', trip_id: TRIP }],
    options: [
      { id: 'opt1', poll_id: 'poll1', place_id: PLACE },
      { id: 'opt2', poll_id: 'poll1', place_id: PLACE },
    ],
    votes: [
      { option_id: 'opt1', user_id: AMY, choice: 'no', rank: null, conflict_flag: false, updated_at: '2026-12-01T10:00:00+00:00' },
      { option_id: 'opt2', user_id: AMY, choice: 'yes', rank: null, conflict_flag: false, updated_at: '2026-12-02T10:00:00+00:00' },
    ],
    items: [
      { id: 'i1', trip_id: TRIP, place_id: PLACE, created_by: ME, day: '2027-03-13', window_start: '2027-03-13T14:00:00+00:00', window_end: '2027-03-13T16:00:00+00:00', status: 'confirmed', backup_for_id: null, notes: null, created_at: T0 },
    ],
    expenses: [
      {
        id: 'e1', trip_id: TRIP, payer_id: ME, title: 'Hotel', amount: 300, category: 'lodging', split_type: 'equal', status: 'estimated', linked_item_id: null, created_at: T0,
        expense_shares: [
          { expense_id: 'e1', user_id: ME, amount: 150, settled: false },
          { expense_id: 'e1', user_id: AMY, amount: 150, settled: false },
        ],
      },
    ],
    messages: [{ id: 'm1', trip_id: TRIP, sender_id: AMY, body: 'Museum?', linked_type: 'place', linked_id: PLACE, pinned: false, created_at: T0 }],
    updates: [{ id: 'u1', trip_id: TRIP, kind: 'new_member', summary: 'Amy joined the trip', related_id: AMY, created_at: T0 }],
    myPreferences: [
      { trip_id: TRIP, user_id: ME, budget_min: 40, budget_max: 120, budget_visibility: 'summary', interests: ['museum', 'food', 'not-a-category'], pace: 'relaxed', hard_nos: ['heights'], soft_nos: [], access_needs: null, updated_at: T0 },
    ],
    availability: [
      { id: 'a1', trip_id: TRIP, user_id: ME, window_start: '2027-03-13T10:00:00+00:00', window_end: '2027-03-13T18:00:00+00:00', visibility: 'exact' },
      { id: 'a2', trip_id: TRIP, user_id: AMY, window_start: '2027-03-13T12:00:00+00:00', window_end: '2027-03-13T20:00:00+00:00', visibility: 'exact' },
      { id: 'a3', trip_id: TRIP, user_id: BEN, window_start: '2027-03-13T00:00:00+00:00', window_end: '2027-03-13T01:00:00+00:00', visibility: 'exact' },
    ],
    summaries: {
      [TRIP]: { member_count: 2, responses: 2, budget_hidden: true, pace_counts: { relaxed: 1, balanced: 1, busy: 0 }, interest_counts: { museum: 2, food: 1 }, group_hard_nos: ['heights'] },
    },
    covers: {},
    ...over,
  };
}

describe('Turning database rows into app data', () => {
  it('keeps trip times as wall-clock times', () => {
    expect(toDbTime('2027-03-13T14:00:00')).toBe('2027-03-13T14:00:00Z');
    expect(toDbTime('2027-03-13T14:00:00Z')).toBe('2027-03-13T14:00:00Z');
    expect(fromDbTime('2027-03-13T14:00:00+00:00')).toBe('2027-03-13T14:00:00');
    expect(fromDbTime(toDbTime('2027-03-13T09:30:00'))).toBe('2027-03-13T09:30:00');
  });

  it('builds a trip with only people still in it', () => {
    const state = buildCloudState(ME, rows());
    const t = state.trips[0];
    expect(state.meId).toBe(ME);
    expect(state.onboarded).toBe(true);
    expect(t.members.map((m) => m.userId)).toEqual([ME, AMY]);
    expect(state.people[AMY].name).toBe('Amy');
    expect(t.cover).toBe(defaultCover(TRIP));
    expect(t.places[0]).toMatchObject({ name: 'Art Institute', category: 'museum', costPerPerson: 32, durationMin: 120, sourceType: 'maps' });
    expect(t.itinerary[0]).toMatchObject({ placeId: PLACE, start: '2027-03-13T14:00:00', status: 'confirmed' });
    expect(t.expenses[0].shares).toHaveLength(2);
    expect(t.messages[0].linkedPlaceId).toBe(PLACE);
  });

  it('counts one vote per person per idea, newest wins', () => {
    const t = buildCloudState(ME, rows()).trips[0];
    expect(t.votes).toEqual([{ placeId: PLACE, userId: AMY, choice: 'yes' }]);
  });

  it('only has MY Group Fit answers, and ignores unknown interests', () => {
    const t = buildCloudState(ME, rows()).trips[0];
    expect(t.preferences).toHaveLength(1);
    expect(t.preferences[0]).toMatchObject({ userId: ME, budgetMin: 40, budgetMax: 120, interests: ['museum', 'food'], pace: 'relaxed' });
    expect(t.preferences[0].availability).toEqual([{ start: '2027-03-13T10:00:00', end: '2027-03-13T18:00:00' }]);
  });

  it('uses the cover saved in the database first, and ignores unknown ones', () => {
    const base = rows();
    const withCover = (cover: string) => ({ ...base, trips: [{ ...base.trips[0], cover }], covers: { [TRIP]: 'beach' } });
    expect(buildCloudState(ME, withCover('forest')).trips[0].cover).toBe('forest');
    expect(buildCloudState(ME, withCover('not-a-cover')).trips[0].cover).toBe('beach');
  });

  it('uses the cover picked on this phone when there is one', () => {
    expect(buildCloudState(ME, rows({ covers: { [TRIP]: 'beach' } })).trips[0].cover).toBe('beach');
  });

  it('builds the Group Snapshot from the summary and shared free times', () => {
    const snap = buildSnapshot(buildCloudState(ME, rows()).trips[0]);
    expect(snap.responses).toBe(2);
    expect(snap.budget.hidden).toBe(true);
    expect(snap.interestCounts.museum).toBe(2);
    expect(snap.groupHardNos).toEqual(['heights']);
    // Sam 10-6 and Amy 12-8 overlap 12-6. Ben left, so his time doesn't count.
    expect(snap.bestWindows[0]).toMatchObject({ start: '2027-03-13T12:00:00', end: '2027-03-13T18:00:00', freeCount: 2 });
  });

  it('reads a summary safely, even when parts are missing', () => {
    const s = parseSummary({ responses: 4, budget_hidden: false, budget_overlap_min: '50', budget_overlap_max: 90, budget_has_overlap: true });
    expect(s).toMatchObject({ responses: 4, budgetHidden: false, budgetMin: 50, budgetMax: 90, groupHardNos: [] });
    expect(parseSummary(null).budgetHidden).toBe(true);
  });
});

/** A pretend Supabase client that writes down every call instead of using the internet. */
function fakeClient(data: Record<string, unknown[]> = {}) {
  const calls: { table: string; op: string; payload?: unknown; filters: [string, unknown][] }[] = [];
  const client = {
    from(table: string) {
      const call = { table, op: 'select', payload: undefined as unknown, filters: [] as [string, unknown][] };
      calls.push(call);
      const builder: Record<string, unknown> = {};
      const chain = (name: string) => (...args: unknown[]) => {
        if (['insert', 'update', 'upsert', 'delete'].includes(name)) {
          call.op = name;
          call.payload = args[0];
        } else if (['eq', 'in'].includes(name)) call.filters.push([String(args[0]), args[1]]);
        return builder;
      };
      for (const n of ['select', 'insert', 'update', 'upsert', 'delete', 'eq', 'in', 'order', 'limit']) builder[n] = chain(n);
      builder.single = () => Promise.resolve({ data: { id: `${table}-new` }, error: null });
      builder.then = (resolve: (v: unknown) => unknown) => resolve({ data: call.op === 'select' ? (data[table] ?? []) : null, error: null });
      return builder;
    },
    rpc(name: string, args: unknown) {
      calls.push({ table: `rpc:${name}`, op: 'rpc', payload: args, filters: [] });
      return Promise.resolve({ data: 'new-id', error: null });
    },
  };
  return { client: client as never, calls, writes: () => calls.filter((c) => c.op !== 'select') };
}

describe('Saving changes to the database', () => {
  const start = (): AppState => buildCloudState(ME, rows());

  it('adding to the plan saves the item, a "what changed" note, and a chat message', async () => {
    const before = start();
    const action = { type: 'addToPlan', tripId: TRIP, placeId: PLACE, start: '2027-03-14T11:00:00', end: '2027-03-14T13:00:00', status: 'flexible' } as const;
    const after = reducer(before, action);
    const { client, writes } = fakeClient();
    await pushAction(client, ME, action, before, after);
    const tables = writes().map((w) => `${w.op}:${w.table}`);
    expect(tables).toEqual(['insert:itinerary_items', 'insert:messages', 'insert:trip_updates']);
    const item = writes()[0].payload as Record<string, unknown>;
    expect(item).toMatchObject({ trip_id: TRIP, place_id: PLACE, day: '2027-03-14', window_start: '2027-03-14T11:00:00Z', status: 'flexible' });
    expect(item.id).toBe(after.trips[0].itinerary.at(-1)!.id);
    expect(writes()[1].payload).toMatchObject({ linked_type: 'place', linked_id: PLACE });
  });

  it('linking a message to a plan item and pinning it update the message row (US-30)', async () => {
    const withItem = reducer(start(), { type: 'addToPlan', tripId: TRIP, placeId: PLACE, start: '2027-03-14T11:00:00', end: '2027-03-14T13:00:00', status: 'flexible' });
    const itemId = withItem.trips[0].itinerary.at(-1)!.id;
    const link = { type: 'linkMessage', tripId: TRIP, messageId: 'm1', itemId } as const;
    const linked = reducer(withItem, link);
    const first = fakeClient();
    await pushAction(first.client, ME, link, withItem, linked);
    expect(first.writes()).toHaveLength(1);
    expect(first.writes()[0]).toMatchObject({ table: 'messages', op: 'update', payload: { linked_type: 'item', linked_id: itemId } });

    const pin = { type: 'pinMessage', tripId: TRIP, messageId: 'm1', pinned: true } as const;
    const second = fakeClient();
    await pushAction(second.client, ME, pin, linked, reducer(linked, pin));
    expect(second.writes()).toHaveLength(1);
    expect(second.writes()[0]).toMatchObject({ table: 'messages', op: 'update', payload: { pinned: true } });
  });

  it('making a new join code calls the database function (US-02)', async () => {
    const { client, calls } = fakeClient();
    expect(await newJoinCode(client, TRIP)).toEqual({ code: 'new-id' });
    expect(calls[0]).toMatchObject({ table: 'rpc:regenerate_join_code', payload: { p_trip_id: TRIP } });
  });

  it('reads item links and pins from the database', () => {
    const r = rows();
    r.messages = [{ ...r.messages[0], linked_type: 'item', linked_id: 'i9', pinned: true }];
    const m = buildCloudState(ME, r).trips[0].messages[0];
    expect(m).toMatchObject({ linkedItemId: 'i9', pinned: true });
    expect(m.linkedPlaceId).toBeUndefined();
  });

  it('a first vote makes the "Ideas" poll and an option, then saves the vote', async () => {
    const before = start();
    const action = { type: 'vote', tripId: TRIP, placeId: PLACE, choice: 'yes' } as const;
    const { client, writes } = fakeClient();
    await pushAction(client, ME, action, before, reducer(before, action));
    expect(writes().map((w) => `${w.op}:${w.table}`)).toEqual(['insert:polls', 'insert:poll_options', 'upsert:votes']);
    expect(writes()[2].payload).toEqual({ option_id: 'poll_options-new', user_id: ME, choice: 'yes' });
  });

  it('clearing a vote deletes it', async () => {
    const before = start();
    const action = { type: 'vote', tripId: TRIP, placeId: PLACE, choice: null } as const;
    const { client, writes } = fakeClient({ polls: [{ id: 'poll1' }], poll_options: [{ id: 'opt1' }] });
    await pushAction(client, ME, action, before, reducer(before, action));
    expect(writes()).toHaveLength(1);
    expect(writes()[0]).toMatchObject({ table: 'votes', op: 'delete' });
  });

  it('saving Group Fit stores my answers, shares my free times, and marks me done', async () => {
    const before = start();
    const prefs = { budgetMin: 30, budgetMax: 90, interests: ['food' as const], pace: 'busy' as const, hardNos: [], availability: [{ start: '2027-03-13T10:00:00', end: '2027-03-13T12:00:00' }] };
    const action = { type: 'savePreferences', tripId: TRIP, prefs } as const;
    const { client, writes } = fakeClient();
    await pushAction(client, ME, action, before, reducer(before, action));
    expect(writes().map((w) => `${w.op}:${w.table}`)).toEqual(['upsert:preferences', 'delete:availability', 'insert:availability', 'update:trip_members']);
    expect((writes()[2].payload as unknown[])[0]).toMatchObject({ visibility: 'exact', window_start: '2027-03-13T10:00:00Z' });
  });

  it('a new cost goes through save_expense so the shares always add up', async () => {
    const before = start();
    const expense = { title: 'Pizza', amount: 40, payerId: ME, category: 'food' as const, splitType: 'equal' as const, shares: [{ userId: ME, amount: 20, settled: false }, { userId: AMY, amount: 20, settled: false }] };
    const action = { type: 'addExpense', tripId: TRIP, expense } as const;
    const { client, writes } = fakeClient();
    await pushAction(client, ME, action, before, reducer(before, action));
    expect(writes()[0]).toMatchObject({ table: 'rpc:save_expense' });
    expect(writes()[0].payload).toMatchObject({ p_trip_id: TRIP, p_amount: 40, p_shares: [{ user_id: ME, amount: 20 }, { user_id: AMY, amount: 20 }] });
  });

  it('settling up marks the right shares as paid', async () => {
    const before = start();
    const action = { type: 'settleBetween', tripId: TRIP, from: AMY, to: ME } as const;
    const { client, writes } = fakeClient();
    await pushAction(client, ME, action, before, reducer(before, action));
    expect(writes()).toEqual([{ table: 'expense_shares', op: 'update', payload: { settled: true }, filters: [['expense_id', 'e1'], ['user_id', AMY]] }]);
  });

  it('leaving marks me as "left" (the database then deletes my private answers)', async () => {
    const before = start();
    const action = { type: 'leaveTrip', tripId: TRIP } as const;
    const { client, writes } = fakeClient();
    await pushAction(client, ME, action, before, reducer(before, action));
    expect(writes()[0]).toMatchObject({ table: 'trip_members', op: 'update', payload: { join_status: 'left' } });
  });

  it('removing a plan item deletes it', async () => {
    const before = start();
    const action = { type: 'removeItem', tripId: TRIP, itemId: 'i1' } as const;
    const { client, writes } = fakeClient();
    await pushAction(client, ME, action, before, reducer(before, action));
    expect(writes()).toEqual([{ table: 'itinerary_items', op: 'delete', payload: undefined, filters: [['id', ['i1']]] }]);
  });
});

describe('Account form checks', () => {
  it('checks names, emails, and passwords in plain words', () => {
    expect(validateName('  ')).toMatch(/first name/);
    expect(validateName('Sam')).toBeNull();
    expect(validateEmail('sam@school')).toMatch(/email/);
    expect(validateEmail(' sam@school.org ')).toBeNull();
    expect(validatePassword('short1')).toMatch(/8 characters/);
    expect(validatePassword('longpassword')).toMatch(/number/);
    expect(validatePassword('trip2027go')).toBeNull();
  });

  it('turns database errors into friendly messages', () => {
    expect(friendlyAuthError('Invalid login credentials')).toMatch(/don't match/);
    expect(friendlyAuthError('Email not confirmed')).toMatch(/confirm/);
    expect(friendlyAuthError('User already registered')).toMatch(/already has an account/);
  });

  it('reads tokens from a reset-password link', () => {
    expect(tokensFromUrl('exp://host/--/reset-password#access_token=a&refresh_token=b&type=recovery')).toEqual({ accessToken: 'a', refreshToken: 'b', type: 'recovery' });
    expect(tokensFromUrl('exp://host/--/reset-password')).toBeNull();
  });
});
