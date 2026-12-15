import { COVER_IDS, EXPENSE_CATEGORIES, PLACE_CATEGORIES } from '@/domain/categories';
import type {
  AppState,
  Expense,
  ExpenseCategory,
  GroupFitSummary,
  ItineraryItem,
  Message,
  Pace,
  Person,
  Place,
  PlaceCategory,
  Preferences,
  Role,
  SourceType,
  TimeWindow,
  Trip,
  TripUpdate,
  Vote,
  VoteChoice,
} from '@/domain/types';
import type { Json, Tables } from '@/types/database';

/**
 * TURNING DATABASE ROWS INTO APP DATA
 * The database uses snake_case names and separate tables. The screens
 * use the same Trip shape as demo mode. These functions convert one
 * into the other. They are "pure" (no internet), so they are easy to test.
 */

// ---------- Times ----------
// The app treats trip times as "wall clock" times, like 2 PM in the trip's
// city, no matter where your phone is. We store them in the database as
// that same clock time marked UTC, so every phone shows the same 2 PM.

/** "2027-03-12T14:00:00" -> "2027-03-12T14:00:00Z" */
export function toDbTime(local: string): string {
  return /([zZ]|[+-]\d\d:?\d\d)$/.test(local) ? local : `${local}Z`;
}

/** "2027-03-12T14:00:00+00:00" -> "2027-03-12T14:00:00" */
export function fromDbTime(db: string): string {
  const d = new Date(db);
  return Number.isNaN(d.getTime()) ? db.slice(0, 19) : d.toISOString().slice(0, 19);
}

// ---------- Small helpers ----------

export const AVATAR_COLORS = ['#7C5CDB', '#C2185B', '#257A4C', '#B45F06', '#1D64D8', '#0B7C7C', '#C0262D', '#475569'];

/** Always gives the same number for the same text. */
function hash(text: string): number {
  let h = 0;
  for (let i = 0; i < text.length; i++) h = (h * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(h);
}

/** The color someone picked, or else the one from their id. */
export function avatarColor(p: { id: string; avatar_color?: string | null }): string {
  return p.avatar_color && /^#[0-9A-Fa-f]{6}$/.test(p.avatar_color) ? p.avatar_color : colorFor(p.id);
}

/** Each person always gets the same avatar color on every phone. */
export function colorFor(userId: string): string {
  return AVATAR_COLORS[hash(userId) % AVATAR_COLORS.length];
}

/**
 * Trips save their cover in the database (the `cover` column, added in Phase 3).
 * Older trips without one get a cover picked from the trip id (always the same one).
 */
function isCoverId(id: string): boolean {
  return (COVER_IDS as string[]).includes(id);
}

export function defaultCover(tripId: string): string {
  return COVER_IDS[hash(tripId) % COVER_IDS.length];
}

function strings(value: Json | null | undefined): string[] {
  return Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : [];
}

function placeCategory(value: string | null): PlaceCategory {
  return value && value in PLACE_CATEGORIES ? (value as PlaceCategory) : 'attraction';
}

function expenseCategory(value: string): ExpenseCategory {
  return value in EXPENSE_CATEGORIES ? (value as ExpenseCategory) : 'other';
}

const SOURCE_TYPES: SourceType[] = ['manual', 'link', 'tiktok', 'instagram', 'youtube', 'maps'];
const PACES: Pace[] = ['relaxed', 'balanced', 'busy'];

// ---------- The group summary ----------

/** Reads what get_group_fit_summary returns. Missing parts become safe empty values. */
export function parseSummary(raw: Json | null): GroupFitSummary {
  const o = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, Json | undefined>;
  const num = (v: Json | undefined) => (typeof v === 'number' ? v : typeof v === 'string' && v !== '' && !Number.isNaN(Number(v)) ? Number(v) : undefined);
  const counts = (v: Json | undefined): Record<string, number> => {
    const out: Record<string, number> = {};
    if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k, n] of Object.entries(v)) out[k] = num(n as Json) ?? 0;
    return out;
  };
  const pace = counts(o.pace_counts);
  const interests = counts(o.interest_counts);
  return {
    memberCount: num(o.member_count) ?? 0,
    responses: num(o.responses) ?? 0,
    budgetHidden: o.budget_hidden !== false,
    budgetMin: num(o.budget_overlap_min),
    budgetMax: num(o.budget_overlap_max),
    budgetHasOverlap: typeof o.budget_has_overlap === 'boolean' ? o.budget_has_overlap : undefined,
    paceCounts: { relaxed: pace.relaxed ?? 0, balanced: pace.balanced ?? 0, busy: pace.busy ?? 0 },
    interestCounts: Object.fromEntries(Object.entries(interests).filter(([k]) => k in PLACE_CATEGORIES)) as GroupFitSummary['interestCounts'],
    groupHardNos: strings(o.group_hard_nos as Json),
  };
}

// ---------- Everything the app downloads ----------

export type CloudRows = {
  me: Tables<'profiles'> | null;
  trips: Tables<'trips'>[];
  members: Tables<'trip_members'>[];
  profiles: Tables<'profiles'>[];
  places: Tables<'saved_places'>[];
  polls: Pick<Tables<'polls'>, 'id' | 'trip_id'>[];
  options: Pick<Tables<'poll_options'>, 'id' | 'poll_id' | 'place_id'>[];
  votes: Tables<'votes'>[];
  items: Tables<'itinerary_items'>[];
  expenses: (Tables<'expenses'> & { expense_shares: Tables<'expense_shares'>[] })[];
  messages: Tables<'messages'>[];
  updates: Tables<'trip_updates'>[];
  /** Only MY preference rows (the rules don't let anyone read others'). */
  myPreferences: Tables<'preferences'>[];
  availability: Tables<'availability'>[];
  summaries: Record<string, Json | null>;
  /** Covers picked on this phone, by trip id (only used for trips made before the cover column) */
  covers: Record<string, string>;
};

/** Builds the whole app state for a signed-in person from downloaded rows. */
export function buildCloudState(userId: string, rows: CloudRows): AppState {
  const people: Record<string, Person> = {};
  for (const p of rows.profiles) people[p.id] = { id: p.id, name: p.display_name, color: avatarColor(p) };
  people[userId] = {
    id: userId,
    name: rows.me?.display_name ?? people[userId]?.name ?? 'You',
    color: rows.me ? avatarColor(rows.me) : (people[userId]?.color ?? colorFor(userId)),
  };

  // Which idea each poll option is about, so votes can be counted per idea.
  const pollTrip = new Map(rows.polls.map((p) => [p.id, p.trip_id]));
  const optionPlace = new Map<string, { tripId: string; placeId: string }>();
  for (const o of rows.options) {
    const tripId = pollTrip.get(o.poll_id);
    if (tripId && o.place_id) optionPlace.set(o.id, { tripId, placeId: o.place_id });
  }

  const trips: Trip[] = rows.trips.map((t) => {
    const members = rows.members
      .filter((m) => m.trip_id === t.id && m.join_status === 'joined')
      .map((m) => ({ userId: m.user_id, role: m.role as Role, groupFitDone: m.group_fit_done }));
    const memberIds = new Set(members.map((m) => m.userId));

    const places: Place[] = rows.places
      .filter((p) => p.trip_id === t.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((p) => ({
        id: p.id,
        name: p.name,
        category: placeCategory(p.category),
        address: p.address ?? undefined,
        lat: p.lat ?? undefined,
        lng: p.lng ?? undefined,
        costPerPerson: Number(p.est_cost_per_person ?? 0),
        durationMin: p.est_duration_min ?? 60,
        tags: strings(p.tags),
        sourceUrl: p.source_url ?? undefined,
        sourceType: SOURCE_TYPES.includes(p.source_type as SourceType) ? (p.source_type as SourceType) : 'manual',
        submittedBy: p.submitted_by,
        notes: p.notes ?? undefined,
        createdAt: fromDbTime(p.created_at),
      }));
    const placeIds = new Set(places.map((p) => p.id));

    // One vote per person per idea. If there are two (rare), the newest wins.
    const latest = new Map<string, Tables<'votes'>>();
    for (const v of rows.votes) {
      const target = optionPlace.get(v.option_id);
      if (!target || target.tripId !== t.id || !placeIds.has(target.placeId)) continue;
      const key = `${target.placeId}|${v.user_id}`;
      const prev = latest.get(key);
      if (!prev || v.updated_at > prev.updated_at) latest.set(key, v);
    }
    const votes: Vote[] = [...latest.entries()].map(([key, v]) => ({ placeId: key.split('|')[0], userId: v.user_id, choice: v.choice as VoteChoice }));

    const itinerary: ItineraryItem[] = rows.items
      .filter((i) => i.trip_id === t.id && i.place_id)
      .map((i) => ({
        id: i.id,
        placeId: i.place_id!,
        start: fromDbTime(i.window_start),
        end: fromDbTime(i.window_end),
        status: i.status as ItineraryItem['status'],
        backupForId: i.backup_for_id ?? undefined,
        notes: i.notes ?? undefined,
      }));

    const expenses: Expense[] = rows.expenses
      .filter((e) => e.trip_id === t.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((e) => ({
        id: e.id,
        title: e.title,
        amount: Number(e.amount),
        payerId: e.payer_id,
        category: expenseCategory(e.category),
        splitType: e.split_type === 'equal' ? 'equal' : 'custom',
        shares: e.expense_shares.map((s) => ({ userId: s.user_id, amount: Number(s.amount), settled: s.settled })),
        createdAt: fromDbTime(e.created_at),
      }));

    const messages: Message[] = rows.messages
      .filter((m) => m.trip_id === t.id)
      .sort((a, b) => a.created_at.localeCompare(b.created_at))
      .map((m) => ({
        id: m.id,
        senderId: m.sender_id,
        body: m.body,
        createdAt: fromDbTime(m.created_at),
        linkedPlaceId: m.linked_type === 'place' && m.linked_id ? m.linked_id : undefined,
        linkedItemId: m.linked_type === 'item' && m.linked_id ? m.linked_id : undefined,
        pinned: m.pinned || undefined,
      }));

    const updates: TripUpdate[] = rows.updates
      .filter((u) => u.trip_id === t.id)
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .map((u) => ({ id: u.id, kind: u.kind as TripUpdate['kind'], summary: u.summary, createdAt: fromDbTime(u.created_at) }));

    // Free times: everyone's, grouped by person (only people still in the trip).
    const sharedAvailability: Record<string, TimeWindow[]> = {};
    for (const a of rows.availability) {
      if (a.trip_id !== t.id || !memberIds.has(a.user_id)) continue;
      (sharedAvailability[a.user_id] ??= []).push({ start: fromDbTime(a.window_start), end: fromDbTime(a.window_end) });
    }

    const mine = rows.myPreferences.find((p) => p.trip_id === t.id && p.user_id === userId);
    const preferences: Preferences[] = mine
      ? [
          {
            userId,
            budgetMin: Number(mine.budget_min ?? 0),
            budgetMax: Number(mine.budget_max ?? 0),
            interests: strings(mine.interests).filter((i): i is PlaceCategory => i in PLACE_CATEGORIES),
            pace: PACES.includes(mine.pace as Pace) ? (mine.pace as Pace) : 'balanced',
            hardNos: strings(mine.hard_nos),
            availability: sharedAvailability[userId] ?? [],
          },
        ]
      : [];

    return {
      id: t.id,
      title: t.title,
      destination: t.destination ?? '',
      startDate: t.start_date ?? '',
      endDate: t.end_date ?? t.start_date ?? '',
      currency: t.currency,
      joinCode: t.join_code,
      cover: (t.cover && isCoverId(t.cover) ? t.cover : undefined) ?? rows.covers[t.id] ?? defaultCover(t.id),
      coverPhotoPath: t.cover_photo_path ?? undefined,
      members,
      preferences,
      places,
      votes,
      itinerary,
      expenses,
      messages,
      updates,
      createdAt: fromDbTime(t.created_at),
      cloud: { summary: parseSummary(rows.summaries[t.id] ?? null), sharedAvailability },
    };
  });

  trips.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return { meId: userId, onboarded: true, people, trips };
}
