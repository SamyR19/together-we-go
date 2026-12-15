import { View } from 'react-native';
import MapView, { Marker, UrlTile } from 'react-native-maps';

import { Icon } from '@/components/Icon';
import { AppText } from '@/components/ui';
import { PLACE_CATEGORIES } from '@/domain/categories';
import type { Place } from '@/domain/types';
import { RADAR_MAX_ZOOM } from '@/services/weather';

export type MapStyle = 'standard' | 'satellite';

/**
 * Full-screen map. Each idea is a big round "bubble" pin with a white
 * ring and its name underneath, so you can read the map at a glance.
 */
export function PlaceMap({
  places,
  onSelect,
  selectedId,
  mapStyle = 'standard',
  radarUrl,
}: {
  places: Place[];
  onSelect: (id: string) => void;
  selectedId?: string;
  /** 'satellite' shows real photos from above, with street and city names on top. */
  mapStyle?: MapStyle;
  /** Rain radar tiles to lay over the map (from RainViewer). */
  radarUrl?: string;
}) {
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
    <MapView
      style={{ flex: 1 }}
      initialRegion={region}
      mapType={mapStyle === 'satellite' ? 'hybrid' : 'standard'}
      showsPointsOfInterests={false}
      accessibilityLabel={`${mapStyle === 'satellite' ? 'Satellite map' : 'Map'} with ${pinned.length} ideas${radarUrl ? ', with rain radar on' : ''}.`}>
      {radarUrl ? (
        // Radar sits under the pins. Free tiles stop at zoom 7, so closer in we stretch the zoom 7 picture.
        <UrlTile key={radarUrl} urlTemplate={radarUrl} maximumNativeZ={RADAR_MAX_ZOOM} maximumZ={19} opacity={0.6} tileSize={256} zIndex={1} />
      ) : null}
      {pinned.map((p) => {
        const on = p.id === selectedId;
        const size = on ? 58 : 46;
        // Names only when there's room: few pins, or the one you picked. Like Apple Maps, so labels never pile up.
        const showName = on || pinned.length <= 4;
        const dark = mapStyle === 'satellite';
        return (
          <Marker key={p.id} coordinate={{ latitude: p.lat!, longitude: p.lng! }} anchor={{ x: 0.5, y: 0.4 }} onPress={() => onSelect(p.id)} tracksViewChanges={false} accessibilityLabel={p.name}>
            <View style={{ alignItems: 'center', width: 110 }}>
              <View
                style={{
                  width: size,
                  height: size,
                  borderRadius: size / 2,
                  backgroundColor: PLACE_CATEGORIES[p.category].color,
                  borderWidth: 3,
                  borderColor: on ? '#1D64D8' : '#FFFFFF',
                  alignItems: 'center',
                  justifyContent: 'center',
                  shadowColor: '#000',
                  shadowOpacity: 0.25,
                  shadowRadius: 8,
                  shadowOffset: { width: 0, height: 4 },
                  elevation: 6,
                }}>
                <Icon sf={PLACE_CATEGORIES[p.category].sf} fallback={PLACE_CATEGORIES[p.category].lucide} size={on ? 26 : 20} color="#FFFFFF" />
              </View>
              {showName ? (
                <AppText
                  variant="caption"
                  numberOfLines={2}
                  maxFontSizeMultiplier={1.4}
                  style={{
                    color: dark ? '#FFFFFF' : '#111111',
                    textAlign: 'center',
                    marginTop: 3,
                    fontWeight: '700',
                    textShadowColor: dark ? 'rgba(0,0,0,0.85)' : '#FFFFFF',
                    textShadowRadius: 4,
                  }}>
                  {p.name}
                </AppText>
              ) : null}
            </View>
          </Marker>
        );
      })}
    </MapView>
  );
}
