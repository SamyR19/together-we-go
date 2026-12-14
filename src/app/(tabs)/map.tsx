import { router } from 'expo-router';
import { List } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass, GlassGroup } from '@/components/glass/Glass';
import { GlassChip } from '@/components/glass/GlassChip';
import { Icon } from '@/components/Icon';
import { PlaceMap } from '@/components/map/PlaceMap';
import { PlaceMeta } from '@/components/trip/PlaceMeta';
import { AppText } from '@/components/ui';
import { useStore } from '@/data/store';
import { PLACE_CATEGORIES } from '@/domain/categories';
import type { PlaceCategory } from '@/domain/types';
import { useTheme } from '@/theme';

/**
 * MAP: the whole screen is the map. Filters float on glass at the top,
 * and the picked place floats on glass at the bottom.
 */
export default function MapTab() {
  const { state } = useStore();
  const { colors, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const [tripIndex, setTripIndex] = useState(0);
  const [filter, setFilter] = useState<PlaceCategory | 'all'>('all');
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
  const categories = [...new Set(trip.places.map((p) => p.category))];
  const selected = places.find((p) => p.id === selectedId) ?? places[0];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <PlaceMap places={places} onSelect={setSelectedId} selectedId={selected?.id} />

      {/* Top: trip name + filters, on glass */}
      <View style={{ position: 'absolute', top: insets.top + spacing.sm, left: 0, right: 0, gap: spacing.sm }}>
        <View style={{ flexDirection: 'row', paddingHorizontal: spacing.lg, gap: spacing.sm }}>
          <Glass interactive style={{ borderRadius: radius.pill, flex: 1 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Showing ${trip.title}${state.trips.length > 1 ? '. Tap to switch trips.' : ''}`}
              onPress={() => {
                setTripIndex(tripIndex + 1);
                setSelectedId(undefined);
                setFilter('all');
              }}
              style={{ minHeight: 48, paddingHorizontal: spacing.lg, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <AppText style={{ fontSize: 20 }}>{trip.coverEmoji}</AppText>
              <AppText variant="bodyStrong" numberOfLines={1} style={{ flex: 1 }}>
                {trip.title}
              </AppText>
              <AppText variant="small" tone="muted">
                {places.length} ideas
              </AppText>
            </Pressable>
          </Glass>
          <Glass interactive style={{ borderRadius: 24 }}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="See ideas as a list"
              onPress={() => router.push(`/trip/${trip.id}/ideas`)}
              style={{ width: 48, height: 48, alignItems: 'center', justifyContent: 'center' }}>
              <Icon sf="list.bullet" fallback={List} size={20} color={colors.text} />
            </Pressable>
          </Glass>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: spacing.lg }}>
          <GlassGroup style={{ flexDirection: 'row', gap: spacing.sm }}>
            <GlassChip label="All" selected={filter === 'all'} onPress={() => setFilter('all')} />
            {categories.map((c) => (
              <GlassChip key={c} emoji={PLACE_CATEGORIES[c].emoji} label={PLACE_CATEGORIES[c].label} selected={filter === c} onPress={() => setFilter(c)} />
            ))}
          </GlassGroup>
        </ScrollView>
      </View>

      {/* Bottom: the picked place */}
      {selected ? (
        <View style={{ position: 'absolute', left: spacing.lg, right: spacing.lg, bottom: insets.bottom + 76 }}>
          <Glass style={{ borderRadius: radius.xl, borderCurve: 'continuous' }}>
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
