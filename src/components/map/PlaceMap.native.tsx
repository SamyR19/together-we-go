import { View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { AppText } from '@/components/ui';
import { PLACE_CATEGORIES } from '@/domain/categories';
import type { Place } from '@/domain/types';
import { useTheme } from '@/theme';

/** Full-screen map with one round emoji pin per idea. */
export function PlaceMap({ places, onSelect, selectedId }: { places: Place[]; onSelect: (id: string) => void; selectedId?: string }) {
  const { colors } = useTheme();
  const pinned = places.filter((p) => p.lat !== undefined && p.lng !== undefined);
  const lats = pinned.map((p) => p.lat!);
  const lngs = pinned.map((p) => p.lng!);
  const region = pinned.length
    ? {
        latitude: (Math.min(...lats) + Math.max(...lats)) / 2 - 0.004,
        longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
        latitudeDelta: Math.max(0.03, (Math.max(...lats) - Math.min(...lats)) * 1.9),
        longitudeDelta: Math.max(0.03, (Math.max(...lngs) - Math.min(...lngs)) * 1.9),
      }
    : undefined;

  return (
    <MapView
      style={{ flex: 1 }}
      initialRegion={region}
      showsPointsOfInterests={false}
      accessibilityLabel={`Map with ${pinned.length} ideas. Tap a pin, or use the list button.`}>
      {pinned.map((p) => {
        const on = p.id === selectedId;
        return (
          <Marker key={p.id} coordinate={{ latitude: p.lat!, longitude: p.lng! }} onPress={() => onSelect(p.id)} tracksViewChanges={false} accessibilityLabel={p.name}>
            <View
              style={{
                width: on ? 52 : 42,
                height: on ? 52 : 42,
                borderRadius: 26,
                backgroundColor: colors.surface,
                borderWidth: 3,
                borderColor: on ? '#1D64D8' : colors.surface,
                alignItems: 'center',
                justifyContent: 'center',
                shadowColor: '#000',
                shadowOpacity: 0.25,
                shadowRadius: 6,
                shadowOffset: { width: 0, height: 3 },
                elevation: 5,
              }}>
              <AppText style={{ fontSize: on ? 26 : 21 }}>{PLACE_CATEGORIES[p.category].emoji}</AppText>
            </View>
          </Marker>
        );
      })}
    </MapView>
  );
}
