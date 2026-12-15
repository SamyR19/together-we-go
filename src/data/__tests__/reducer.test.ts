import { reducer } from '../reducer';
import { buildInitialState } from '../seed';

describe('reducer', () => {
  const start = () => ({ ...buildInitialState(), onboarded: true });

  it('posts a linked chat message when an idea is added to the plan (US-19)', () => {
    const s = start();
    const trip = s.trips[0];
    const place = trip.places[0];
    const next = reducer(s, { type: 'addToPlan', tripId: trip.id, placeId: place.id, start: '2027-03-13T11:00:00', end: '2027-03-13T13:00:00', status: 'confirmed' });
    const t = next.trips[0];
    const msg = t.messages.at(-1)!;
    expect(t.itinerary).toHaveLength(trip.itinerary.length + 1);
    expect(msg.senderId).toBe(s.meId);
    expect(msg.linkedPlaceId).toBe(place.id);
    expect(msg.body).toContain(place.name);
    expect(msg.body).toContain('as confirmed');
  });

  it('removes the trip from this phone when you leave it (US-05)', () => {
    const s = start();
    const next = reducer(s, { type: 'leaveTrip', tripId: s.trips[0].id });
    expect(next.trips.find((t) => t.id === s.trips[0].id)).toBeUndefined();
  });

  it('turns old emoji covers into icon covers when loading saved data', () => {
    const s = start();
    const old = { ...s, trips: s.trips.map((t) => ({ ...t, cover: undefined, coverEmoji: '🏖️' })) } as unknown as typeof s;
    const next = reducer(s, { type: 'hydrate', state: old });
    expect(next.trips[0].cover).toBe('beach');
  });
});
