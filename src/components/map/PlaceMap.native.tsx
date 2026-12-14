import { View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { AppText } from '@/components/ui';
import { PLACE_CATEGORIES } from '@/domain/categories';
import type { Place } from '@/domain/types';

/**
 * Full-screen map. Each idea is a big round "bubble" pin with a white
 * ring and its name underneath, so you can read the map at a glance.
 */
export function PlaceMap({ places, onSelect, selectedId }: { places: Place[]; onSelect: (id: string) => void; selectedId?: string }) {
  const pinned = places.filter((p) => p.lat !== undefined && p.lng !== undefined);
  const lats = pinned.map((p) => p.lat!);
  const lngs = pinned.map((p) => p.lng!);
  const region = pinned.length
    ? {
        latitude: (Math.min(...lats) + Math.max(...lats)) / 2 - 0.006,
        longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
        latitudeDelta: Math.max(0.035, (Math.max(...lats) - Math.min(...lats)) * 2.1),
        longitudeDelta: Math.max(0.035, (Math.max(...lngs) - Math.min(...lngs)) * 2.1),
      }
    : undefined;

  return (
    <MapView style={{ flex: 1 }} initialRegion={region} showsPointsOfInterests={false} accessibilityLabel={`Map with ${pinned.length} ideas.`}>
      {pinned.map((p) => {
        const on = p.id === selectedId;
        const size = on ? 64 : 54;
        return (
          <Marker key={p.id} coordinate={{ latitude: p.lat!, longitude: p.lng! }} anchor={{ x: 0.5, y: 0.4 }} onPress={() => onSelect(p.id)} tracksViewChanges={false} accessibilityLabel={p.name}>
            <View style={{ alignItems: 'center', width: 110 }}>
              <View
                style={{
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  backgroundColor: PIN_COLORS[p.category],
                  borderWidth: 4,
                  borderColor: on ? '#1D64D8' : '#FFFFFF',
                  alignItems: 'center',
                  justifyContent: 'center',
                  shadowColor: '#000',
                  shadowOpacity: 0.25,
                  shadowRadius: 8,
                  shadowOffset: { width: 0, height: 4 },
                  elevation: 6,
                }}>
                <AppText style={{ fontSize: on ? 30 : 25, lineHeight: on ? 36 : 30 }}>{PLACE_CATEGORIES[p.category].emoji}</AppText>
              </View>
              <AppText
                variant="caption"
                numberOfLines={2}
                style={{ color: '#111111', textAlign: 'center', marginTop: 3, fontWeight: '700', textShadowColor: '#FFFFFF', textShadowRadius: 4 }}>
                {p.name}
              </AppText>
            </View>
          </Marker>
        );
      })}
    </MapView>
  );
}

/** Soft background colors for each kind of place. */
const PIN_COLORS: Record<Place['category'], string> = {
  food: '#FFE3D6',
  cafe: '#F3E6D8',
  nightlife: '#EDE3FF',
  attraction: '#FFE1E1',
  outdoors: '#DDF5E3',
  museum: '#E3ECFF',
  shopping: '#FFE9F3',
  stay: '#E8F0F2',
};
