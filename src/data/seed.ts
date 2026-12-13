import type { AppState, Person, Place, Preferences, Trip } from '@/domain/types';

/**
 * DEMO DATA
 * A 3-day Chicago trip with 5 friends. It's loaded on first launch and
 * whenever you tap "Reset demo" on the Profile screen. Everything works
 * offline, so the competition demo can't be ruined by bad Wi-Fi.
 *
 * "me" (the person holding the phone) has NOT done Group Fit yet, so
 * the demo can show filling it out live.
 */

export const ME = 'me';

export const DEMO_PEOPLE: Record<string, Person> = {
  me: { id: 'me', name: 'You', color: '#7C5CDB' },
  maya: { id: 'maya', name: 'Maya', color: '#E0567A' },
  jordan: { id: 'jordan', name: 'Jordan', color: '#2E8B57' },
  priya: { id: 'priya', name: 'Priya', color: '#D9822B' },
  leo: { id: 'leo', name: 'Leo', color: '#2F7FD8' },
  sam: { id: 'sam', name: 'Sam', color: '#8A5A44' },
  ava: { id: 'ava', name: 'Ava', color: '#C2410C' },
};

const t = (day: string, hm: string) => `${day}T${hm}:00`;
const FRI = '2027-03-12';
const SAT = '2027-03-13';
const SUN = '2027-03-14';

function place(p: Omit<Place, 'createdAt' | 'tags'> & { tags?: string[] }): Place {
  return { tags: [], createdAt: '2027-02-20T18:00:00', ...p };
}

const chicagoPlaces: Place[] = [
  place({ id: 'art', name: 'Art Institute of Chicago', category: 'museum', address: '111 S Michigan Ave', lat: 41.8796, lng: -87.6237, costPerPerson: 32, durationMin: 180, tags: ['indoors'], sourceType: 'maps', sourceUrl: 'https://maps.google.com/?q=Art+Institute+of+Chicago', submittedBy: 'priya' }),
  place({ id: 'cruise', name: 'Architecture River Cruise', category: 'attraction', address: '112 E Wacker Dr', lat: 41.8885, lng: -87.6247, costPerPerson: 55, durationMin: 90, tags: ['boat', 'outdoors'], sourceType: 'tiktok', sourceUrl: 'https://www.tiktok.com/@chitravels/video/7311223344', submittedBy: 'maya' }),
  place({ id: 'pizza', name: "Lou Malnati's Pizzeria", category: 'food', address: '439 N Wells St', lat: 41.8904, lng: -87.6337, costPerPerson: 22, durationMin: 75, tags: ['pizza'], sourceType: 'instagram', sourceUrl: 'https://www.instagram.com/p/C9deepdish/', submittedBy: 'jordan' }),
  place({ id: 'skydeck', name: 'Skydeck at Willis Tower', category: 'attraction', address: '233 S Wacker Dr', lat: 41.8789, lng: -87.6359, costPerPerson: 35, durationMin: 90, tags: ['heights'], sourceType: 'youtube', sourceUrl: 'https://www.youtube.com/watch?v=skydeck101', submittedBy: 'jordan' }),
  place({ id: 'kayak', name: 'Kayak tour on the Chicago River', category: 'outdoors', address: '1501 N Magnolia Ave', lat: 41.8868, lng: -87.6386, costPerPerson: 48, durationMin: 120, tags: ['water', 'outdoors'], sourceType: 'tiktok', sourceUrl: 'https://www.tiktok.com/@paddlechi/video/7299887766', submittedBy: 'leo' }),
  place({ id: 'bean', name: 'Millennium Park and The Bean', category: 'outdoors', address: '201 E Randolph St', lat: 41.8826, lng: -87.6226, costPerPerson: 0, durationMin: 60, tags: ['outdoors', 'free'], sourceType: 'manual', submittedBy: 'me' }),
  place({ id: 'comedy', name: 'Second City comedy show', category: 'nightlife', address: '1616 N Wells St', lat: 41.9113, lng: -87.6351, costPerPerson: 45, durationMin: 120, tags: ['late night'], sourceType: 'link', sourceUrl: 'https://www.secondcity.com/shows/chicago', submittedBy: 'maya' }),
  place({ id: 'coffee', name: 'Intelligentsia Coffee', category: 'cafe', address: '53 E Randolph St', lat: 41.884, lng: -87.6264, costPerPerson: 7, durationMin: 30, tags: ['coffee'], sourceType: 'instagram', sourceUrl: 'https://www.instagram.com/p/C8latteart/', submittedBy: 'priya' }),
  place({ id: 'tasting', name: 'Fancy tasting menu dinner', category: 'food', address: '1723 N Halsted St', lat: 41.9134, lng: -87.6482, costPerPerson: 290, durationMin: 180, tags: ['fine dining'], sourceType: 'tiktok', sourceUrl: 'https://www.tiktok.com/@luxeats/video/7300011122', submittedBy: 'leo' }),
];

const prefs = (p: Preferences) => p;
const chicagoPrefs: Preferences[] = [
  prefs({ userId: 'maya', budgetMin: 60, budgetMax: 150, interests: ['food', 'attraction', 'nightlife'], pace: 'busy', hardNos: [], availability: [{ start: t(FRI, '17:00'), end: t(FRI, '23:00') }, { start: t(SAT, '09:00'), end: t(SAT, '20:00') }, { start: t(SUN, '09:00'), end: t(SUN, '14:00') }] }),
  prefs({ userId: 'jordan', budgetMin: 40, budgetMax: 120, interests: ['food', 'outdoors', 'attraction'], pace: 'balanced', hardNos: [], availability: [{ start: t(FRI, '18:00'), end: t(FRI, '23:30') }, { start: t(SAT, '11:00'), end: t(SAT, '22:00') }, { start: t(SUN, '10:00'), end: t(SUN, '15:00') }] }),
  prefs({ userId: 'priya', budgetMin: 80, budgetMax: 200, interests: ['museum', 'cafe', 'food'], pace: 'relaxed', hardNos: [], availability: [{ start: t(FRI, '17:30'), end: t(FRI, '22:00') }, { start: t(SAT, '10:00'), end: t(SAT, '18:00') }, { start: t(SUN, '09:00'), end: t(SUN, '13:00') }] }),
  prefs({ userId: 'leo', budgetMin: 50, budgetMax: 110, interests: ['outdoors', 'nightlife', 'food'], pace: 'balanced', hardNos: ['heights'], availability: [{ start: t(FRI, '19:00'), end: t(FRI, '23:59') }, { start: t(SAT, '11:00'), end: t(SAT, '23:00') }, { start: t(SUN, '11:00'), end: t(SUN, '16:00') }] }),
];

export function buildDemoTrip(): Trip {
  return {
    id: 'chicago',
    title: 'Chicago Spring Break',
    destination: 'Chicago, IL',
    startDate: FRI,
    endDate: SUN,
    currency: 'USD',
    joinCode: 'CHIG2W',
    coverEmoji: '🌆',
    members: [
      { userId: 'me', role: 'organizer', groupFitDone: false },
      { userId: 'maya', role: 'member', groupFitDone: true },
      { userId: 'jordan', role: 'member', groupFitDone: true },
      { userId: 'priya', role: 'member', groupFitDone: true },
      { userId: 'leo', role: 'member', groupFitDone: true },
    ],
    preferences: chicagoPrefs,
    places: chicagoPlaces,
    votes: [
      { placeId: 'cruise', userId: 'maya', choice: 'yes' },
      { placeId: 'cruise', userId: 'jordan', choice: 'yes' },
      { placeId: 'cruise', userId: 'priya', choice: 'maybe' },
      { placeId: 'cruise', userId: 'leo', choice: 'yes' },
      { placeId: 'pizza', userId: 'maya', choice: 'yes' },
      { placeId: 'pizza', userId: 'jordan', choice: 'yes' },
      { placeId: 'pizza', userId: 'leo', choice: 'yes' },
      { placeId: 'pizza', userId: 'priya', choice: 'yes' },
      { placeId: 'art', userId: 'priya', choice: 'yes' },
      { placeId: 'art', userId: 'maya', choice: 'maybe' },
      { placeId: 'art', userId: 'leo', choice: 'no' },
      { placeId: 'comedy', userId: 'maya', choice: 'yes' },
      { placeId: 'comedy', userId: 'leo', choice: 'yes' },
      { placeId: 'comedy', userId: 'priya', choice: 'no' },
      { placeId: 'kayak', userId: 'leo', choice: 'yes' },
      { placeId: 'kayak', userId: 'jordan', choice: 'yes' },
      { placeId: 'kayak', userId: 'priya', choice: 'maybe' },
      { placeId: 'skydeck', userId: 'jordan', choice: 'yes' },
      { placeId: 'tasting', userId: 'leo', choice: 'yes' },
    ],
    itinerary: [
      { id: 'i1', placeId: 'pizza', start: t(FRI, '19:00'), end: t(FRI, '20:30'), status: 'confirmed' },
      { id: 'i2', placeId: 'coffee', start: t(SAT, '10:30'), end: t(SAT, '11:00'), status: 'flexible' },
      { id: 'i3', placeId: 'kayak', start: t(SAT, '12:00'), end: t(SAT, '14:00'), status: 'confirmed', notes: 'Cancelled if it rains or storms.' },
      { id: 'i4', placeId: 'art', start: t(SAT, '12:00'), end: t(SAT, '15:00'), status: 'backup', backupForId: 'i3', notes: 'Indoor plan B for the kayak tour.' },
      { id: 'i5', placeId: 'bean', start: t(SAT, '15:30'), end: t(SAT, '16:30'), status: 'flexible' },
      { id: 'i6', placeId: 'cruise', start: t(SUN, '11:00'), end: t(SUN, '12:30'), status: 'confirmed' },
    ],
    expenses: [
      {
        id: 'e1', title: 'Airbnb (2 nights)', amount: 600, payerId: 'maya', category: 'lodging', splitType: 'equal', createdAt: '2027-02-21T12:00:00',
        shares: ['me', 'maya', 'jordan', 'priya', 'leo'].map((userId) => ({ userId, amount: 120, settled: false })),
      },
      {
        id: 'e2', title: 'Cruise tickets', amount: 275, payerId: 'me', category: 'activities', splitType: 'equal', createdAt: '2027-02-22T12:00:00',
        shares: ['me', 'maya', 'jordan', 'priya', 'leo'].map((userId) => ({ userId, amount: 55, settled: userId === 'priya' })),
      },
    ],
    messages: [
      { id: 'm1', senderId: 'maya', body: 'Booked the Airbnb! 🎉 Added it to the wallet.', createdAt: '2027-02-21T12:05:00' },
      { id: 'm2', senderId: 'leo', body: 'Kayak tour looks so fun. If it rains we can do the Art Institute instead.', createdAt: '2027-02-22T09:10:00', linkedPlaceId: 'kayak' },
      { id: 'm3', senderId: 'priya', body: 'Yes please, I really want to see the museum either way 😄', createdAt: '2027-02-22T09:15:00' },
    ],
    updates: [
      { id: 'u1', kind: 'decision', summary: "Lou Malnati's won Friday dinner (4 yes votes).", createdAt: '2027-02-22T20:00:00' },
      { id: 'u2', kind: 'new_member', summary: 'Leo joined the trip.', createdAt: '2027-02-20T18:30:00' },
    ],
    createdAt: '2027-02-20T18:00:00',
  };
}

/** A second trip that's NOT on your list yet. Join it with code SEAWKD to demo joining. */
export function buildJoinableTrip(): Trip {
  return {
    id: 'seattle',
    title: 'Seattle Summer Weekend',
    destination: 'Seattle, WA',
    startDate: '2027-07-16',
    endDate: '2027-07-18',
    currency: 'USD',
    joinCode: 'SEAWKD',
    coverEmoji: '🌲',
    members: [
      { userId: 'sam', role: 'organizer', groupFitDone: true },
      { userId: 'ava', role: 'member', groupFitDone: false },
    ],
    preferences: [],
    places: [
      place({ id: 'needle', name: 'Space Needle', category: 'attraction', lat: 47.6205, lng: -122.3493, costPerPerson: 39, durationMin: 90, sourceType: 'maps', submittedBy: 'sam' }),
      place({ id: 'pike', name: 'Pike Place Market', category: 'shopping', lat: 47.6097, lng: -122.3422, costPerPerson: 15, durationMin: 120, sourceType: 'instagram', sourceUrl: 'https://www.instagram.com/p/pikeplace/', submittedBy: 'ava' }),
    ],
    votes: [],
    itinerary: [],
    expenses: [],
    messages: [{ id: 'sm1', senderId: 'sam', body: 'Welcome! Add ideas to the Inbox 🌲', createdAt: '2027-05-01T10:00:00' }],
    updates: [],
    createdAt: '2027-05-01T10:00:00',
  };
}

export function buildInitialState(): AppState {
  return {
    meId: ME,
    onboarded: false,
    people: { ...DEMO_PEOPLE },
    trips: [buildDemoTrip()],
  };
}
