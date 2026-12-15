import { Check, Cloud, CloudRain, Globe, Map as MapIcon, Sparkles, X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, Switch, View } from 'react-native';
import MapView from 'react-native-maps';
import Animated, { SlideInDown, SlideOutDown } from 'react-native-reanimated';

import { Glass } from '@/components/glass/Glass';
import { BRAND_BLUE } from '@/components/glass/GlassButton';
import { Icon, type SFSymbol } from '@/components/Icon';
import { IconTile } from '@/components/IconTile';
import { AppText } from '@/components/ui';
import type { WeatherNow } from '@/services/weather';
import { useTheme } from '@/theme';

import type { MapStyle } from './PlaceMap';

/**
 * CONTROL STACK: round glass buttons stacked in one tall glass pill,
 * floating on the right edge of the map. Each button is 52pt (bigger
 * than the 44pt minimum) and says what it does to VoiceOver.
 */
export function MapControlStack({ children }: { children: ReactNode }) {
  return (
    <Glass interactive style={{ width: 56, borderRadius: 28, paddingVertical: 2 }}>
      {children}
    </Glass>
  );
}

export function MapControlButton({ sf, fallback, label, hint, on, onPress }: { sf: SFSymbol; fallback: typeof MapIcon; label: string; hint?: string; on?: boolean; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={hint}
      accessibilityState={on === undefined ? undefined : { selected: on }}
      onPress={onPress}
      style={{ width: 56, height: 52, alignItems: 'center', justifyContent: 'center' }}>
      <Icon sf={sf} fallback={fallback} size={22} color={on ? BRAND_BLUE : colors.text} />
    </Pressable>
  );
}

/** WEATHER CHIP: the weather right now where your trip is, on a small glass pill. */
export function WeatherChip({ weather, place }: { weather: WeatherNow; place?: string }) {
  return (
    <Glass style={{ borderRadius: 20 }}>
      <View
        accessible
        accessibilityLabel={`Weather${place ? ` in ${place}` : ''}: ${weather.tempF} degrees, ${weather.label}`}
        style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 40, paddingHorizontal: 14 }}>
        <Icon sf={weather.symbol as SFSymbol} fallback={Cloud} size={18} color={iconColor(weather)} />
        <AppText variant="label">{weather.tempF}°</AppText>
        <AppText variant="small" tone="muted" numberOfLines={1}>
          {weather.label}
        </AppText>
      </View>
    </Glass>
  );
}

function iconColor(w: WeatherNow) {
  if (w.kind === 'clear') return w.isDay ? '#C27803' : '#5856D6';
  if (w.kind === 'snow') return '#2F6FDE';
  if (w.kind === 'rain' || w.kind === 'drizzle' || w.kind === 'storm') return '#1D64D8';
  return '#5C5C66';
}

/**
 * RADAR LEGEND: what the radar colors mean. Shown on glass at the top
 * whenever the radar is on. RainViewer's free colors run from pale blue
 * (light) to deep blue, then yellow and red (heavy).
 */
const RAIN_SCALE = ['#9BD9FF', '#3DA5F5', '#1452C8', '#F7D23E', '#EB4B3A'];
export function RadarLegend() {
  return (
    <Glass style={{ borderRadius: 20 }}>
      <View
        accessible
        accessibilityLabel="Rain radar is on. Pale blue means light rain, deep blue means steady rain, yellow and red mean heavy rain. Updated every 10 minutes."
        style={{ flexDirection: 'row', alignItems: 'center', gap: 8, minHeight: 36, paddingHorizontal: 14 }}>
        <AppText variant="small">Light</AppText>
        <View style={{ flexDirection: 'row', gap: 3 }}>
          {RAIN_SCALE.map((c) => (
            <View key={c} style={{ width: 11, height: 11, borderRadius: 6, backgroundColor: c }} />
          ))}
        </View>
        <AppText variant="small">Heavy</AppText>
      </View>
    </Glass>
  );
}

/**
 * LAYERS PANEL: a white sheet that slides up over the map, with the map
 * style and the weather layers. Big rows with a picture tile on the left
 * and a check or switch on the right.
 */
export function MapLayersPanel({
  bottom,
  mapStyle,
  radar,
  effects,
  weather,
  center,
  onChange,
  onClose,
}: {
  bottom: number;
  mapStyle: MapStyle;
  radar: boolean;
  effects: boolean;
  weather?: WeatherNow;
  /** Where the trip is, so the style previews show the real place. */
  center?: { lat: number; lng: number };
  onChange: (c: { mapStyle?: MapStyle; radar?: boolean; effects?: boolean }) => void;
  onClose: () => void;
}) {
  const { colors, spacing } = useTheme();
  return (
    <Animated.View entering={SlideInDown.duration(260)} exiting={SlideOutDown.duration(200)} style={{ position: 'absolute', left: spacing.sm, right: spacing.sm, bottom }}>
      <View
        accessibilityViewIsModal
        style={{
          backgroundColor: colors.surface,
          borderRadius: 34,
          borderCurve: 'continuous',
          padding: spacing.lg,
          gap: spacing.md,
          shadowColor: '#000',
          shadowOpacity: 0.18,
          shadowRadius: 24,
          shadowOffset: { width: 0, height: 8 },
          elevation: 12,
        }}>
        <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }}>
          <View style={{ flex: 1, gap: 4 }}>
            <AppText variant="heading" accessibilityRole="header">
              Map and weather
            </AppText>
            <AppText tone="muted" variant="small">
              Pick how the map looks and see the weather where your trip is. Radar refreshes every 10 minutes.
            </AppText>
          </View>
          <Glass interactive style={{ width: 44, height: 44, borderRadius: 22 }}>
            <Pressable accessibilityRole="button" accessibilityLabel="Close map and weather" onPress={onClose} style={{ width: 44, height: 44, alignItems: 'center', justifyContent: 'center' }}>
              <Icon sf="xmark" fallback={X} size={18} color={colors.text} />
            </Pressable>
          </Glass>
        </View>

        <View accessibilityRole="radiogroup" accessibilityLabel="Map style" style={{ flexDirection: 'row', gap: spacing.sm }}>
          <StyleOption label="Standard" kind="standard" center={center} sf="map.fill" fallback={MapIcon} colors={['#E9F1E3', '#CFE3F7']} iconColor="#1D64D8" on={mapStyle === 'standard'} onPress={() => onChange({ mapStyle: 'standard' })} />
          <StyleOption label="Satellite" kind="satellite" center={center} sf="globe.americas.fill" fallback={Globe} colors={['#204A2E', '#0E2A4A']} iconColor="#FFFFFF" on={mapStyle === 'satellite'} onPress={() => onChange({ mapStyle: 'satellite' })} />
        </View>

        <LayerRow
          tile={<IconTile sf="cloud.rain.fill" lucide={CloudRain} color="#1D64D8" size={52} />}
          title="Rain radar"
          body="Live rain and snow from weather radar"
          value={radar}
          onChange={(v) => onChange({ radar: v })}
        />
        <LayerRow
          tile={<IconTile sf="sparkles" lucide={Sparkles} color="#5856D6" size={52} />}
          title="Weather effects"
          body={weather ? `Gentle rain or snow over the map when it's falling there. Now: ${weather.label.toLowerCase()}.` : "Gentle rain or snow over the map when it's falling there."}
          value={effects}
          onChange={(v) => onChange({ effects: v })}
        />
        <AppText variant="caption" tone="muted" style={{ textAlign: 'center' }}>
          Weather data by Open-Meteo.com. Radar by RainViewer.
        </AppText>
      </View>
    </Animated.View>
  );
}

function StyleOption({
  label,
  kind,
  center,
  sf,
  fallback,
  colors: fill,
  iconColor,
  on,
  onPress,
}: {
  label: string;
  kind: MapStyle;
  center?: { lat: number; lng: number };
  sf: SFSymbol;
  fallback: typeof MapIcon;
  colors: [string, string];
  iconColor: string;
  on: boolean;
  onPress: () => void;
}) {
  const { colors, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      accessibilityLabel={`${label} map`}
      onPress={onPress}
      style={{ flex: 1, gap: spacing.xs, alignItems: 'center' }}>
      <View
        style={{
          alignSelf: 'stretch',
          height: 76,
          borderRadius: 18,
          borderCurve: 'continuous',
          backgroundColor: fill[0],
          borderWidth: on ? 3 : 1,
          borderColor: on ? BRAND_BLUE : colors.border,
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        }}>
        {center ? (
          // A real, tiny map of the trip in this style, like the picker in Apple Maps. You can't move it.
          <MapView
            pointerEvents="none"
            style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }}
            mapType={kind === 'satellite' ? 'hybrid' : 'standard'}
            initialRegion={{ latitude: center.lat, longitude: center.lng, latitudeDelta: 0.06, longitudeDelta: 0.06 }}
            scrollEnabled={false}
            zoomEnabled={false}
            rotateEnabled={false}
            pitchEnabled={false}
            showsPointsOfInterests={false}
            showsCompass={false}
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden
          />
        ) : (
          <>
            <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 38, backgroundColor: fill[1] }} />
            <Icon sf={sf} fallback={fallback} size={30} color={iconColor} />
          </>
        )}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
        {on ? <Icon sf="checkmark.circle.fill" fallback={Check} size={16} color={BRAND_BLUE} /> : null}
        <AppText variant="label" style={{ color: on ? BRAND_BLUE : colors.text }}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}

function LayerRow({ tile, title, body, value, onChange }: { tile: ReactNode; title: string; body: string; value: boolean; onChange: (v: boolean) => void }) {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, backgroundColor: colors.background, borderRadius: 22, borderCurve: 'continuous', padding: spacing.md }}>
      {tile}
      <View style={{ flex: 1, gap: 2 }}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="small" tone="muted">
          {body}
        </AppText>
      </View>
      <Switch value={value} onValueChange={onChange} trackColor={{ true: BRAND_BLUE }} accessibilityLabel={title} accessibilityHint={body} />
    </View>
  );
}
