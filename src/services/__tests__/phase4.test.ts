import { reducer } from '@/data/reducer';
import { buildDemoTrip, buildInitialState } from '@/data/seed';

import { canPin, messageLink, messagesAbout, pinnedMessages } from '../chatLinks';
import { friendlyError, isNetworkError, isOffline } from '../errors';
import { inviteMessage } from '../invite';
import { guessFromScreenshot } from '../screenshotText';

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

describe('US-02: invite link and new code', () => {
  it('puts the code and the link in the invite', () => {
    const text = inviteMessage({ title: 'Chicago', joinCode: 'ABC234' }, 'togetherwego://join-trip?code=ABC234');
    expect(text).toContain('Code: ABC234');
    expect(text).toContain('togetherwego://join-trip?code=ABC234');
  });
});

describe('Friendly error messages', () => {
  it('explains common problems in plain words', () => {
    expect(friendlyError('TypeError: Network request failed')).toMatch(/internet/);
    expect(isNetworkError('Failed to fetch')).toBe(true);
    expect(friendlyError('new row violates row-level security policy for table "messages"')).toMatch(/permission/);
    expect(friendlyError('JWT expired')).toMatch(/sign in again/);
    expect(friendlyError('duplicate key value violates unique constraint')).toMatch(/already saved/);
  });
  it('keeps messages it does not know', () => {
    expect(friendlyError('Something odd')).toBe('Something odd');
    expect(isNetworkError('Something odd')).toBe(false);
  });
});

describe('Offline banner', () => {
  it('shows only when the phone is sure it is offline', () => {
    expect(isOffline({ isConnected: false })).toBe(true);
    expect(isOffline({ isConnected: true, isInternetReachable: false })).toBe(true);
    expect(isOffline({ isConnected: true, isInternetReachable: true })).toBe(false);
    expect(isOffline({ isConnected: null, isInternetReachable: null })).toBe(false);
  });
});

describe('US-14: guess a place from a screenshot', () => {
  it('skips app clutter and finds the place name, link, and address', () => {
    const lines = [
      '9:41',
      '@chicagofoodie',
      'Follow',
      'best deep dish in the city honestly you have to try it before you leave!!',
      "📍 Lou Malnati's Pizzeria",
      '439 N Wells St',
      '12.4K',
      'Liked by sam and others',
      'loumalnatis.com',
    ];
    const g = guessFromScreenshot(lines);
    expect(g.names[0]).toBe("Lou Malnati's Pizzeria");
    expect(g.address).toBe('439 N Wells St');
    expect(g.url).toBe('https://loumalnatis.com');
  });
  it('returns no guesses when there is nothing useful', () => {
    expect(guessFromScreenshot(['9:41', 'Like', '1,204', '@someone']).names).toEqual([]);
  });
});
