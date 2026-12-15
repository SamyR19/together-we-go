import { router, useIsFocused } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Check, ChevronDown, Cloud, CloudSun, Globe, Map as MapIcon, SlidersHorizontal, X } from 'lucide-react-native';
import { useState } from 'react';
import { ActionSheetIOS, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '@/components/glass/Glass';
import { BRAND_BLUE } from '@/components/glass/GlassButton';
import { Icon, type SFSymbol } from '@/components/Icon';
import { IconTile, TripCover } from '@/components/IconTile';
import { MapControlButton, MapControlStack, MapLayersPanel, RadarLegend } from '@/components/map/MapControls';
import { PlaceMap } from '@/components/map/PlaceMap';
import { WeatherEffect } from '@/components/map/WeatherEffect';
import { PlaceMeta } from '@/components/trip/PlaceMeta';
import { AppText } from '@/components/ui';
import { PLACE_CATEGORIES, type IconSpec } from '@/domain/categories';
import type { PlaceCategory, Trip } from '@/domain/types';
import { useMapPrefs, useMapWeather } from '@/hooks/useMapWeather';
import { centerOf, precipitationFor, type WeatherNow } from '@/services/weather';
import { ThemeProvider, useTheme } from '@/theme';

/**
 * HOME MAP: the whole Trips home is a map, like Flighty. Everything that
 * used to be on the Map tab lives here:
 *  - pins for the trip you're looking at (tap one to see it on glass),
 *  - a glass top bar: filters, and the trip name with its weather now
 *    (tap the name to switch trips),
 *  - on the right, one glass pill for Standard / Satellite and the
 *    "Map and weather" panel (rain radar, rain and snow effect),
 *  - soft rain or snow falling over the map when it's falling there.
 * The My Trips sheet sits on top (see TripsSheet).
 */
export function HomeMap({
  trips,
  trip,
  onTrip,
  aboveSheet,
  mapBottom,
  onOverlay,
  topLeft,
}: {
  /** Trips you can switch between. */
  trips: Trip[];
  /** The trip on the map. */
  trip?: Trip;
  onTrip: (id: string) => void;
  /** Distance from the bottom of the screen to the top of the pulled-down sheet. */
  aboveSheet: number;
  /** Distance from the bottom of the screen to the sheet's middle stop, so pins land in the open part. */
  mapBottom: number;
  /** A card or panel opened over the map: the sheet should get out of the way. */
  onOverlay: () => void;
  /** Shown under the top bar on the left (the activity pill). */
  topLeft?: React.ReactNode;
}) {
  const [prefs, setPrefs] = useMapPrefs();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<PlaceCategory | 'all'>('all');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>();
  const [layersOpen, setLayersOpen] = useState(false);
  const [lastTrip, setLastTrip] = useState(trip?.id);
  if (trip?.id !== lastTrip) {
    // A different trip: start fresh.
    setLastTrip(trip?.id);
    setFilter('all');
    setSelectedId(undefined);
  }

  const all = trip?.places ?? [];
  const center = centerOf(all);
  const { weather, radarUrl } = useMapWeather(center, prefs.radar);
  const falling = prefs.effects ? precipitationFor(weather) : undefined;
  const places = all.filter((p) => filter === 'all' || p.category === filter);
  const selected = places.find((p) => p.id === selectedId);
  const satellite = prefs.mapStyle === 'satellite';
  const focused = useIsFocused();

  const switchTrip = () => {
    if (trips.length < 2) return;
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions(
        { title: 'Show on the map', options: [...trips.map((t) => t.title), 'Cancel'], cancelButtonIndex: trips.length },
        (i) => {
          if (trips[i]) onTrip(trips[i].id);
        },
      );
    } else {
      const i = trips.findIndex((t) => t.id === trip?.id);
      onTrip(trips[(i + 1) % trips.length].id);
    }
  };

  return (
    <View style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: colors.surfaceMuted }}>
      {/* Light clock and battery over the dark satellite photo. */}
      {focused ? <StatusBar style={satellite ? 'light' : 'auto'} /> : null}
      <PlaceMap
        places={places}
        onSelect={(id) => {
          setSelectedId(id);
          setLayersOpen(false);
          setFiltersOpen(false);
          onOverlay();
        }}
        selectedId={selected?.id}
        mapStyle={prefs.mapStyle}
        radarUrl={radarUrl}
        focusKey={`${trip?.id}:${filter}`}
        edgePadding={{ top: insets.top + 130, right: 76, bottom: mapBottom + 24, left: 40 }}
      />
      {falling ? <WeatherEffect type={falling.type} intensity={falling.intensity} onDark={satellite} /> : null}

      {/* Over the dark satellite photo the glass turns dark, so the controls switch to light text. */}
      <ThemeProvider scheme={satellite ? 'dark' : undefined}>
        <Controls
          trip={trip}
          trips={trips}
          weather={weather}
          satellite={satellite}
          filter={filter}
          filtersOpen={filtersOpen}
          layersOpen={layersOpen}
          radarOn={prefs.radar && !!radarUrl}
          topLeft={topLeft}
          onSwitchTrip={switchTrip}
          onToggleStyle={() => setPrefs({ mapStyle: satellite ? 'standard' : 'satellite' })}
          onToggleFilters={() => {
            setLayersOpen(false);
            setFiltersOpen(!filtersOpen);
          }}
          onToggleLayers={() => {
            setFiltersOpen(false);
            setSelectedId(undefined);
            if (!layersOpen) onOverlay();
            setLayersOpen(!layersOpen);
          }}
          onFilter={setFilter}
        />

        {layersOpen ? (
          <MapLayersPanel
            bottom={aboveSheet + 12}
            mapStyle={prefs.mapStyle}
            radar={prefs.radar}
            effects={prefs.effects}
            weather={weather}
            center={center}
            onChange={setPrefs}
            onClose={() => setLayersOpen(false)}
          />
        ) : null}

        {selected && trip && !layersOpen ? (
          <PlaceCard trip={trip} place={selected} bottom={aboveSheet + 12} onClose={() => setSelectedId(undefined)} />
        ) : null}
      </ThemeProvider>
    </View>
  );
}

function Controls({
  trip,
  trips,
  weather,
  satellite,
  filter,
  filtersOpen,
  layersOpen,
  radarOn,
  topLeft,
  onSwitchTrip,
  onToggleStyle,
  onToggleFilters,
  onToggleLayers,
  onFilter,
}: {
  trip?: Trip;
  trips: Trip[];
  weather?: WeatherNow;
  satellite: boolean;
  filter: PlaceCategory | 'all';
  filtersOpen: boolean;
  layersOpen: boolean;
  radarOn: boolean;
  topLeft?: React.ReactNode;
  onSwitchTrip: () => void;
  onToggleStyle: () => void;
  onToggleFilters: () => void;
  onToggleLayers: () => void;
  onFilter: (f: PlaceCategory | 'all') => void;
}) {
  const { colors, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const all = trip?.places ?? [];
  const counts = all.reduce<Partial<Record<PlaceCategory, number>>>((acc, p) => ({ ...acc, [p.category]: (acc[p.category] ?? 0) + 1 }), {});
  const categories = Object.keys(counts) as PlaceCategory[];

  return (
    <>
      {/* Top bar: filters, then the trip on the map with its weather right now */}
      {trip ? (
        <View style={{ position: 'absolute', top: insets.top + spacing.sm, left: spacing.lg, right: spacing.lg, flexDirection: 'row', gap: spacing.sm }}>
          <Glass interactive style={{ width: 48, height: 48, borderRadius: 24 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={filtersOpen ? 'Close filters' : filter === 'all' ? 'Filter places' : `Filter places, showing ${PLACE_CATEGORIES[filter].label}`}
              accessibilityState={{ expanded: filtersOpen }}
              onPress={onToggleFilters}
              style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <Icon sf={filtersOpen ? 'xmark' : 'line.3.horizontal.decrease'} fallback={filtersOpen ? X : SlidersHorizontal} size={20} color={filter === 'all' ? colors.text : BRAND_BLUE} />
            </Pressable>
          </Glass>
          <Glass interactive style={{ flex: 1, borderRadius: 24 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Map shows ${trip.title}${weather ? `. ${weather.tempF} degrees, ${weather.label}` : ''}${trips.length > 1 ? '. Tap to switch trips.' : ''}`}
              onPress={onSwitchTrip}
              style={{ minHeight: 48, paddingLeft: spacing.sm, paddingRight: spacing.md, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <TripCover cover={trip.cover} size={32} />
              <AppText variant="label" numberOfLines={1} maxFontSizeMultiplier={1.3} style={{ flex: 1 }}>
                {trip.title}
              </AppText>
              {weather ? (
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                  <Icon sf={weather.symbol as SFSymbol} fallback={Cloud} size={17} color={weatherColor(weather, satellite)} />
                  <AppText variant="label" maxFontSizeMultiplier={1.3}>
                    {weather.tempF}°
                  </AppText>
                </View>
              ) : null}
              {trips.length > 1 ? <Icon sf="chevron.down" fallback={ChevronDown} size={13} color={colors.textMuted} /> : null}
            </Pressable>
          </Glass>
        </View>
      ) : null}

      {/* Under the top bar, left: the activity pill. Then the radar key when radar is on. */}
      <View style={{ position: 'absolute', top: insets.top + 66, left: spacing.lg, gap: spacing.sm, alignItems: 'flex-start' }} pointerEvents="box-none">
        {topLeft}
        {radarOn ? <RadarLegend /> : null}
      </View>

      {/* Right edge: map style and weather layers, in one glass pill */}
      {trip ? (
        <View style={{ position: 'absolute', top: insets.top + 66, right: spacing.lg }} pointerEvents="box-none">
          <MapControlStack>
            <MapControlButton
              sf={satellite ? 'map.fill' : 'globe.americas.fill'}
              fallback={satellite ? MapIcon : Globe}
              label={satellite ? 'Switch to standard map' : 'Switch to satellite map'}
              onPress={onToggleStyle}
            />
            <View style={{ height: 1, marginHorizontal: 14, backgroundColor: colors.border }} />
            <MapControlButton
              sf={radarOn ? 'cloud.rain.fill' : 'cloud.sun'}
              fallback={CloudSun}
              label="Map and weather layers"
              hint="Opens rain radar and weather effects"
              on={layersOpen || radarOn}
              onPress={onToggleLayers}
            />
          </MapControlStack>
        </View>
      ) : null}

      {/* Filter panel on glass */}
      {filtersOpen && trip ? (
        <View style={{ position: 'absolute', top: insets.top + 64, left: spacing.lg, width: 280 }}>
          <Glass style={{ borderRadius: radius.xl, paddingVertical: spacing.sm }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.xs }}>
              <AppText variant="label" tone="muted" accessibilityRole="header">
                Filters
              </AppText>
              {filter !== 'all' ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Clear filter" onPress={() => onFilter('all')} hitSlop={10}>
                  <AppText variant="label" tone="danger">
                    Clear
                  </AppText>
                </Pressable>
              ) : null}
            </View>
            <FilterRow icon={{ sf: 'map.fill', lucide: MapIcon, color: '#1D64D8' }} label="All categories" count={all.length} on={filter === 'all'} onPress={() => onFilter('all')} />
            {categories.map((c) => (
              <FilterRow key={c} icon={PLACE_CATEGORIES[c]} label={PLACE_CATEGORIES[c].label} count={counts[c] ?? 0} on={filter === c} onPress={() => onFilter(c)} />
            ))}
          </Glass>
        </View>
      ) : null}
    </>
  );
}

function weatherColor(w: WeatherNow, onDark: boolean) {
  if (w.kind === 'clear') return w.isDay ? '#E8A20C' : onDark ? '#B9B8FF' : '#5856D6';
  if (w.kind === 'snow' || w.kind === 'rain' || w.kind === 'drizzle' || w.kind === 'storm') return onDark ? '#7DBEFF' : '#1D64D8';
  return onDark ? '#D0D0D8' : '#5C5C66';
}

/** The pin you tapped, on glass just above the sheet. Tap it to vote on it in Ideas. */
function PlaceCard({ trip, place, bottom, onClose }: { trip: Trip; place: Trip['places'][number]; bottom: number; onClose: () => void }) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={{ position: 'absolute', left: spacing.lg, right: spacing.lg, bottom }}>
      <Glass style={{ borderRadius: radius.xl }}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${place.name}. ${place.address ?? ''}`}
            accessibilityHint="Opens Ideas, where you can vote on it"
            onPress={() => router.push(`/trip/${trip.id}/ideas`)}
            style={{ flex: 1, flexDirection: 'row', gap: spacing.md, alignItems: 'center', padding: spacing.lg, paddingRight: 0 }}>
            <IconTile {...PLACE_CATEGORIES[place.category]} size={48} />
            <View style={{ flex: 1, gap: 2 }}>
              <AppText variant="bodyStrong" numberOfLines={1}>
                {place.name}
              </AppText>
              {place.address ? (
                <AppText variant="small" tone="muted" numberOfLines={1}>
                  {place.address}
                </AppText>
              ) : null}
              <PlaceMeta place={place} />
            </View>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel="Close" onPress={onClose} style={{ width: 52, height: 52, alignItems: 'center', justifyContent: 'center', marginRight: spacing.xs }}>
            <Icon sf="xmark.circle.fill" fallback={X} size={24} color={colors.textMuted} />
          </Pressable>
        </View>
      </Glass>
    </View>
  );
}

function FilterRow({ icon, label, count, on, onPress }: { icon: IconSpec; label: string; count: number; on: boolean; onPress: () => void }) {
  const { colors, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: on }}
      accessibilityLabel={`${label}, ${count}`}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: 48,
        paddingHorizontal: spacing.lg,
        backgroundColor: on || pressed ? colors.surfaceMuted : 'transparent',
      })}>
      <IconTile {...icon} size={30} />
      <AppText style={{ flex: 1 }}>
        {label}{' '}
        <AppText tone="muted" variant="small">
          {count}
        </AppText>
      </AppText>
      <View
        style={{
          width: 24,
          height: 24,
          borderRadius: 12,
          borderWidth: on ? 0 : 1.5,
          borderColor: colors.borderStrong,
          backgroundColor: on ? BRAND_BLUE : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        {on ? <Check size={15} color="#FFFFFF" strokeWidth={3} /> : null}
      </View>
    </Pressable>
  );
}
