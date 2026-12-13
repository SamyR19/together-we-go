import { View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { AppText } from '@/components/ui';
import { PLACE_CATEGORIES } from '@/domain/categories';
import type { Place } from '@/domain/types';
import { useTheme } from '@/theme';

/** PHONE map: one round emoji pin per idea. Tapping a pin selects it. */
export function PlaceMap({ places, onSelect, selectedId }: { places: Place[]; onSelect: (id: string) => void; selectedId?: string }) {
  const { colors, radius } = useTheme();
  const pinned = places.filter((p) => p.lat !== undefined && p.lng !== undefined);
  if (pinned.length === 0) return null;
  const lats = pinned.map((p) => p.lat!);
  const lngs = pinned.map((p) => p.lng!);
  const region = {
    latitude: (Math.min(...lats) + Math.max(...lats)) / 2,
    longitude: (Math.min(...lngs) + Math.max(...lngs)) / 2,
    latitudeDelta: Math.max(0.02, (Math.max(...lats) - Math.min(...lats)) * 1.6),
    longitudeDelta: Math.max(0.02, (Math.max(...lngs) - Math.min(...lngs)) * 1.6),
  };

  return (
    <View style={{ height: 340, borderRadius: radius.xl, overflow: 'hidden', borderWidth: 1, borderColor: colors.border }}>
      <MapView style={{ flex: 1 }} initialRegion={region} accessibilityLabel={`Map with ${pinned.length} ideas. The same ideas are listed below.`}>
        {pinned.map((p) => {
          const on = p.id === selectedId;
          return (
            <Marker key={p.id} coordinate={{ latitude: p.lat!, longitude: p.lng! }} title={p.name} onPress={() => onSelect(p.id)} tracksViewChanges={false}>
              <View
                style={{
                  width: on ? 48 : 40,
                  height: on ? 48 : 40,
                  borderRadius: 24,
                  backgroundColor: colors.surface,
                  borderWidth: 3,
                  borderColor: on ? colors.primary : colors.surface,
                  alignItems: 'center',
                  justifyContent: 'center',
                  shadowColor: '#000',
                  shadowOpacity: 0.2,
                  shadowRadius: 4,
                  shadowOffset: { width: 0, height: 2 },
                  elevation: 4,
                }}>
                <AppText style={{ fontSize: on ? 24 : 20 }}>{PLACE_CATEGORIES[p.category].emoji}</AppText>
              </View>
            </Marker>
          );
        })}
      </MapView>
    </View>
  );
}
