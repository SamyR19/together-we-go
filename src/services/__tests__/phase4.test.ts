import { reducer } from '@/data/reducer';
import { buildDemoTrip, buildInitialState } from '@/data/seed';

import { canPin, messageLink, messagesAbout, pinnedMessages } from '../chatLinks';

describe('US-30: link chat messages and pin them', () => {
  const state = buildInitialState();
  const trip = state.trips[0];
  const msg = trip.messages[0];
  const item = trip.itinerary.find((i) => i.status !== 'backup')!;
  const place = trip.places[0];

  it('links a message to a plan item, then to an idea, then clears it', () => {
    let s = reducer(state, { type: 'linkMessage', tripId: trip.id, messageId: msg.id, itemId: item.id });
    let m = s.trips[0].messages[0];
    expect(m.linkedItemId).toBe(item.id);
    expect(m.linkedPlaceId).toBeUndefined();
    expect(messageLink(s.trips[0], m)).toMatchObject({ kind: 'item', id: item.id, path: `/trip/${trip.id}/plan` });
    expect(messagesAbout(s.trips[0], 'item', item.id).map((x) => x.id)).toEqual([msg.id]);

    s = reducer(s, { type: 'linkMessage', tripId: trip.id, messageId: msg.id, placeId: place.id });
    m = s.trips[0].messages[0];
    expect(m.linkedItemId).toBeUndefined();
    expect(messageLink(s.trips[0], m)).toMatchObject({ kind: 'place', label: place.name, path: `/trip/${trip.id}/ideas` });

    s = reducer(s, { type: 'linkMessage', tripId: trip.id, messageId: msg.id });
    expect(messageLink(s.trips[0], s.trips[0].messages[0])).toBeUndefined();
  });

  it("a link to something that was removed shows nothing", () => {
    expect(messageLink(trip, { ...msg, linkedItemId: 'gone' })).toBeUndefined();
    expect(messageLink(trip, { ...msg, linkedPlaceId: 'gone' })).toBeUndefined();
  });

  it('pins and unpins; only the organizer can pin', () => {
    const pinned = reducer(state, { type: 'pinMessage', tripId: trip.id, messageId: msg.id, pinned: true });
    expect(pinnedMessages(pinned.trips[0]).map((m) => m.id)).toEqual([msg.id]);
    const unpinned = reducer(pinned, { type: 'pinMessage', tripId: trip.id, messageId: msg.id, pinned: false });
    expect(pinnedMessages(unpinned.trips[0])).toEqual([]);

    const demo = buildDemoTrip();
    const organizer = demo.members.find((m) => m.role === 'organizer')!;
    const member = demo.members.find((m) => m.role !== 'organizer')!;
    expect(canPin(demo, organizer.userId)).toBe(true);
    expect(canPin(demo, member.userId)).toBe(false);
  });
});
