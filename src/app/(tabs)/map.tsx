import { router } from 'expo-router';
import { Check, SlidersHorizontal, X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '@/components/glass/Glass';
import { BRAND_BLUE } from '@/components/glass/GlassButton';
import { Icon } from '@/components/Icon';
import { PlaceMap } from '@/components/map/PlaceMap';
import { PlaceMeta } from '@/components/trip/PlaceMeta';
import { AppText } from '@/components/ui';
import { useStore } from '@/data/store';
import { PLACE_CATEGORIES } from '@/domain/categories';
import type { PlaceCategory } from '@/domain/types';
import { useTheme } from '@/theme';

/**
 * MAP: the whole screen is the map. A glass filter button opens a glass
 * filter panel. The picked place floats on glass at the bottom.
 */
export default function MapTab() {
  const { state } = useStore();
  const { colors, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const [tripIndex, setTripIndex] = useState(0);
  const [filter, setFilter] = useState<PlaceCategory | 'all'>('all');
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selectedId, setSelectedId] = useState<string>();
  const trip = state.trips[tripIndex % Math.max(1, state.trips.length)];

  if (!trip) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, backgroundColor: colors.background }}>
        <AppText variant="heading">No trips yet</AppText>
        <AppText tone="muted" style={{ textAlign: 'center' }}>
          Make or join a trip and add ideas. They&apos;ll show up here.
        </AppText>
      </View>
    );
  }

  const places = trip.places.filter((p) => filter === 'all' || p.category === filter);
  const counts = trip.places.reduce<Partial<Record<PlaceCategory, number>>>((acc, p) => ({ ...acc, [p.category]: (acc[p.category] ?? 0) + 1 }), {});
  const categories = Object.keys(counts) as PlaceCategory[];
  const selected = places.find((p) => p.id === selectedId);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <PlaceMap places={places} onSelect={setSelectedId} selectedId={selected?.id} />

      {/* Top bar: filter button, trip name, all on glass */}
      <View style={{ position: 'absolute', top: insets.top + spacing.sm, left: spacing.lg, right: spacing.lg, flexDirection: 'row', gap: spacing.sm }}>
        <Glass interactive style={{ width: 48, height: 48, borderRadius: 24 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={filtersOpen ? 'Close filters' : 'Filters'}
            accessibilityState={{ expanded: filtersOpen }}
            onPress={() => setFiltersOpen(!filtersOpen)}
            style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
            <Icon sf={filtersOpen ? 'xmark' : 'line.3.horizontal.decrease'} fallback={filtersOpen ? X : SlidersHorizontal} size={20} color={filter === 'all' ? colors.text : BRAND_BLUE} />
          </Pressable>
        </Glass>
        <Glass interactive style={{ flex: 1, borderRadius: 24 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Showing ${trip.title}${state.trips.length > 1 ? '. Tap to switch trips.' : ''}`}
            onPress={() => {
              setTripIndex(tripIndex + 1);
              setSelectedId(undefined);
              setFilter('all');
            }}
            style={{ minHeight: 48, paddingHorizontal: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            <AppText style={{ fontSize: 18 }}>{trip.coverEmoji}</AppText>
            <AppText variant="label" numberOfLines={1} style={{ flex: 1 }}>
              {trip.title}
            </AppText>
            <AppText variant="small" tone="muted">
              {places.length}
            </AppText>
          </Pressable>
        </Glass>
      </View>

      {/* Filter panel on glass */}
      {filtersOpen ? (
        <View style={{ position: 'absolute', top: insets.top + 64, left: spacing.lg, width: 280 }}>
          <Glass style={{ borderRadius: radius.xl, paddingVertical: spacing.sm }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.xs }}>
              <AppText variant="label" tone="muted" accessibilityRole="header">
                Filters
              </AppText>
              {filter !== 'all' ? (
                <Pressable accessibilityRole="button" accessibilityLabel="Clear filter" onPress={() => setFilter('all')} hitSlop={10}>
                  <AppText variant="label" tone="danger">
                    Clear
                  </AppText>
                </Pressable>
              ) : null}
            </View>
            <FilterRow emoji="🗺️" label="All categories" count={trip.places.length} on={filter === 'all'} onPress={() => setFilter('all')} />
            {categories.map((c) => (
              <FilterRow key={c} emoji={PLACE_CATEGORIES[c].emoji} label={PLACE_CATEGORIES[c].label} count={counts[c] ?? 0} on={filter === c} onPress={() => setFilter(c)} />
            ))}
          </Glass>
        </View>
      ) : null}

      {/* The picked place */}
      {selected ? (
        <View style={{ position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: insets.bottom + 84 }}>
          <Glass style={{ borderRadius: radius.xl }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${selected.name}. ${selected.address ?? ''}. Open ideas to vote.`}
              onPress={() => router.push(`/trip/${trip.id}/ideas`)}
              style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center', padding: spacing.lg }}>
              <AppText style={{ fontSize: 34, lineHeight: 40 }}>{PLACE_CATEGORIES[selected.category].emoji}</AppText>
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="bodyStrong" numberOfLines={1}>
                  {selected.name}
                </AppText>
                {selected.address ? (
                  <AppText variant="small" tone="muted" numberOfLines={1}>
                    {selected.address}
                  </AppText>
                ) : null}
                <PlaceMeta place={selected} />
              </View>
            </Pressable>
          </Glass>
        </View>
      ) : null}
    </View>
  );
}

function FilterRow({ emoji, label, count, on, onPress }: { emoji: string; label: string; count: number; on: boolean; onPress: () => void }) {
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
        backgroundColor: on ? colors.surfaceMuted : pressed ? colors.surfaceMuted : 'transparent',
      })}>
      <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
        <AppText style={{ fontSize: 16 }}>{emoji}</AppText>
      </View>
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
