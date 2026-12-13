import type { Place } from '@/domain/types';

/**
 * WEB fallback. react-native-maps only works on phones, so on the web
 * the Map tab shows just the list under this spot.
 */
export function PlaceMap(_props: { places: Place[]; onSelect: (id: string) => void; selectedId?: string }) {
  return null;
}
