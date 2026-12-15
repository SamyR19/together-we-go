import { useEffect, useState } from 'react';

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
 * The photo for a trip card: your own cover if you picked one,
 * otherwise a photo of the destination. Undefined while loading,
 * null when there's none (the card then shows its gradient).
 */
export function useTripPhoto(tripId: string, destination: string): DestinationPhoto | null | undefined {
  const placeKey = `place:${destination.trim().toLowerCase()}`;
  const mineKey = `custom:${tripId}`;
  const read = () => (memory.get(mineKey) ? memory.get(mineKey) : memory.get(placeKey));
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
  }, [tripId, destination, mineKey, placeKey, version]);

  return photo;
}
