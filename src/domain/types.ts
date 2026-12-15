/**
 * The app's data shapes. These match the database tables in
 * docs/03-erd.md, but use camelCase names (the normal style in
 * TypeScript). Times are ISO strings like "2027-03-12T14:00:00".
 */

export type Role = 'organizer' | 'member' | 'guest';
export type Pace = 'relaxed' | 'balanced' | 'busy';
export type VoteChoice = 'yes' | 'maybe' | 'no';
export type ItemStatus = 'confirmed' | 'flexible' | 'backup' | 'completed';
export type SourceType = 'manual' | 'link' | 'tiktok' | 'instagram' | 'youtube' | 'maps';
export type PlaceCategory = 'food' | 'cafe' | 'nightlife' | 'attraction' | 'outdoors' | 'museum' | 'shopping' | 'stay';
export type ExpenseCategory = 'lodging' | 'transport' | 'food' | 'activities' | 'shopping' | 'other';

export type Person = {
  id: string;
  name: string;
  /** A color for their avatar circle */
  color: string;
};

export type Member = {
  userId: string;
  role: Role;
  groupFitDone: boolean;
};

/** One free-time window, like "Saturday 10 AM to 6 PM". */
export type TimeWindow = {
  start: string;
  end: string;
};

/** A person's PRIVATE Group Fit answers. Only they can see these. */
export type Preferences = {
  userId: string;
  budgetMin: number;
  budgetMax: number;
  interests: PlaceCategory[];
  pace: Pace;
  hardNos: string[];
  availability: TimeWindow[];
};

export type Place = {
  id: string;
  name: string;
  category: PlaceCategory;
  address?: string;
  lat?: number;
  lng?: number;
  costPerPerson: number;
  durationMin: number;
  tags: string[];
  sourceUrl?: string;
  sourceType: SourceType;
  submittedBy: string;
  notes?: string;
  createdAt: string;
};

export type Vote = {
  placeId: string;
  userId: string;
  choice: VoteChoice;
};

export type ItineraryItem = {
  id: string;
  placeId: string;
  start: string;
  end: string;
  status: ItemStatus;
  /** If this is a backup, the item it would replace */
  backupForId?: string;
  notes?: string;
};

export type ExpenseShare = { userId: string; amount: number; settled: boolean };

export type Expense = {
  id: string;
  title: string;
  amount: number;
  payerId: string;
  category: ExpenseCategory;
  splitType: 'equal' | 'custom';
  shares: ExpenseShare[];
  createdAt: string;
};

export type Message = {
  id: string;
  senderId: string;
  body: string;
  createdAt: string;
  /** US-30: a message can point at one idea or one plan item (never both). */
  linkedPlaceId?: string;
  linkedItemId?: string;
  /** Organizers pin important messages to the top of the chat. */
  pinned?: boolean;
};

export type TripUpdate = {
  id: string;
  kind: 'decision' | 'backup_swap' | 'time_change' | 'new_member' | 'new_idea';
  summary: string;
  createdAt: string;
};

/**
 * The group summary the database sends back (from get_group_fit_summary).
 * It has totals and ranges only, never one person's answers.
 */
export type GroupFitSummary = {
  memberCount: number;
  responses: number;
  budgetHidden: boolean;
  budgetMin?: number;
  budgetMax?: number;
  budgetHasOverlap?: boolean;
  paceCounts: Record<Pace, number>;
  interestCounts: Partial<Record<PlaceCategory, number>>;
  groupHardNos: string[];
};

/** Extra facts a synced trip carries, because other people's answers stay on the server. */
export type CloudTripInfo = {
  summary: GroupFitSummary;
  /** Everyone's free times (people share these so the app can find overlap). */
  sharedAvailability: Record<string, TimeWindow[]>;
};

export type Trip = {
  id: string;
  title: string;
  destination: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  currency: string;
  joinCode: string;
  /** Which cover art to show (see TRIP_COVERS), like "city" or "beach". */
  cover: string;
  /** A photo the organizer uploaded as the cover (path in the trip-covers bucket). */
  coverPhotoPath?: string;
  members: Member[];
  preferences: Preferences[];
  places: Place[];
  votes: Vote[];
  itinerary: ItineraryItem[];
  expenses: Expense[];
  messages: Message[];
  updates: TripUpdate[];
  createdAt: string;
  /** Only on trips that sync with an account. Demo trips don't have it. */
  cloud?: CloudTripInfo;
};

export type AppState = {
  /** The person using this phone */
  meId: string;
  onboarded: boolean;
  people: Record<string, Person>;
  trips: Trip[];
};
