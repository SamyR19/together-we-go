import { useEffect, useState } from 'react';

import { Alert } from 'react-native';

import { useTrip } from '@/data/store';
import { clearTripCover, coverLink, uploadTripCover } from '@/services/coverPhoto';
import { customCover, destinationPhoto, setCustomCover, type DestinationPhoto } from '@/services/destinationPhoto';

/** Photos we already found while the app is open, so cards don't flicker. */
const memory = new Map<string, DestinationPhoto | null>();
const listeners = new Set<() => void>();

/** Choose (or clear) your own cover for a trip, and update every card showing it. */
export async function chooseCustomCover(tripId: string, uri: string | null) {
  await setCustomCover(tripId, uri);
  memory.delete(`custom:${tripId}`);
  listeners.forEach((l) => l());
}

/**
 * The organizer's cover: uploaded so the whole group sees it. We also keep
 * it on this phone so it shows right away, before the upload finishes.
 * Returns false if the upload failed (we tell the person why).
 */
export async function chooseSharedCover(
  trip: { id: string; coverPhotoPath?: string },
  photo: { uri: string; base64?: string | null } | null,
  refresh: () => Promise<void>,
): Promise<boolean> {
  await chooseCustomCover(trip.id, photo?.uri ?? null);
  const result = photo
    ? photo.base64
      ? await uploadTripCover(trip.id, photo.base64, trip.coverPhotoPath)
      : { error: "We couldn't read that photo. Try a different one." }
    : await clearTripCover(trip.id, trip.coverPhotoPath);
  if (result.error) {
    Alert.alert("The group can't see this cover yet", `${result.error}\n\nIt still shows on your phone.`);
    return false;
  }
  // The shared cover now wins, so the phone-only copy isn't needed.
  await chooseCustomCover(trip.id, null);
  await refresh();
  return true;
}

/**
 * The photo for a trip card: your own cover if you picked one,
 * otherwise a photo of the destination. Undefined while loading,
 * null when there's none (the card then shows its gradient).
 */
export function useTripPhoto(tripId: string, destination: string): DestinationPhoto | null | undefined {
  const sharedPath = useTrip(tripId)?.coverPhotoPath;
  const sharedKey = sharedPath ? `shared:${sharedPath}` : '';
  const placeKey = `place:${destination.trim().toLowerCase()}`;
  const mineKey = `custom:${tripId}`;
  const read = () => memory.get(mineKey) || (sharedKey ? memory.get(sharedKey) : undefined) || memory.get(placeKey);
  const [photo, setPhoto] = useState<DestinationPhoto | null | undefined>(read);
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const bump = () => setVersion((v) => v + 1);
    listeners.add(bump);
    return () => {
      listeners.delete(bump);
    };
  }, []);

  useEffect(() => {
    let alive = true;
    (async () => {
      let mine = memory.get(mineKey);
      if (mine === undefined) {
        mine = await customCover(tripId);
        memory.set(mineKey, mine);
      }
      if (mine) {
        if (alive) setPhoto(mine);
        return;
      }
      if (sharedPath) {
        let shared = memory.get(sharedKey);
        if (shared === undefined) {
          const uri = await coverLink(sharedPath);
          shared = uri ? { uri, custom: true, credit: 'Cover chosen by the organizer' } : null;
          memory.set(sharedKey, shared);
        }
        if (shared) {
          if (alive) setPhoto(shared);
          return;
        }
      }
      let place = memory.get(placeKey);
      if (place === undefined) {
        place = await destinationPhoto(destination);
        memory.set(placeKey, place);
      }
      if (alive) setPhoto(place);
    })();
    return () => {
      alive = false;
    };
  }, [tripId, destination, mineKey, placeKey, sharedKey, sharedPath, version]);

  return photo;
}
