import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { TAB_BAR_SPACE } from '@/components/FloatingTabBar';
import { PlaceMap } from '@/components/map/PlaceMap';
import { PlaceMeta } from '@/components/trip/PlaceMeta';
import { AppText, Card } from '@/components/ui';
import { useStore } from '@/data/store';
import { PLACE_CATEGORIES } from '@/domain/categories';
import type { PlaceCategory } from '@/domain/types';
import { useTheme } from '@/theme';

/** MAP: every saved idea for a trip, filtered by type. */
export default function MapTab() {
  const { state } = useStore();
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const [tripId, setTripId] = useState(state.trips[0]?.id);
  const [filter, setFilter] = useState<PlaceCategory | 'all'>('all');
  const [selectedId, setSelectedId] = useState<string>();
  const trip = state.trips.find((t) => t.id === tripId) ?? state.trips[0];

  const places = trip ? trip.places.filter((p) => filter === 'all' || p.category === filter) : [];
  const usedCategories = trip ? ([...new Set(trip.places.map((p) => p.category))] as PlaceCategory[]) : [];
  const ordered = selectedId ? [...places].sort((a, b) => (a.id === selectedId ? -1 : b.id === selectedId ? 1 : 0)) : places;

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + spacing.md, paddingHorizontal: spacing.lg, paddingBottom: TAB_BAR_SPACE, gap: spacing.md }}>
      <AppText variant="title" accessibilityRole="header">
        Map
      </AppText>
      {!trip ? (
        <EmptyState emoji="🗺️" title="No trips yet" body="Make or join a trip, then save some ideas. They'll show up here." />
      ) : (
        <>
          {state.trips.length > 1 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
              {state.trips.map((t) => (
                <Chip key={t.id} emoji={t.coverEmoji} label={t.title} selected={t.id === trip.id} onPress={() => setTripId(t.id)} />
              ))}
            </ScrollView>
          ) : null}
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: spacing.sm }}>
            <Chip label="All" selected={filter === 'all'} onPress={() => setFilter('all')} />
            {usedCategories.map((c) => (
              <Chip key={c} emoji={PLACE_CATEGORIES[c].emoji} label={PLACE_CATEGORIES[c].label} selected={filter === c} onPress={() => setFilter(c)} />
            ))}
          </ScrollView>

          <PlaceMap places={places} onSelect={setSelectedId} selectedId={selectedId} />

          <AppText variant="small" tone="muted">
            {places.length} idea{places.length === 1 ? '' : 's'} in {trip.destination}
          </AppText>
          {ordered.length === 0 ? (
            <EmptyState emoji="📍" title="Nothing here" body="No ideas match this filter." />
          ) : (
            ordered.map((p) => (
              <Card
                key={p.id}
                onPress={() => router.push(`/trip/${trip.id}/decide`)}
                accessibilityLabel={`${p.name}. Open the Decision Room.`}
                style={p.id === selectedId ? { borderColor: colors.primary, borderWidth: 2 } : undefined}>
                <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
                  <AppText style={{ fontSize: 28 }} importantForAccessibility="no">
                    {PLACE_CATEGORIES[p.category].emoji}
                  </AppText>
                  <View style={{ flex: 1, gap: 2 }}>
                    <AppText variant="bodyStrong">{p.name}</AppText>
                    {p.address ? (
                      <AppText variant="small" tone="muted">
                        {p.address}
                      </AppText>
                    ) : null}
                    <PlaceMeta place={p} />
                  </View>
                </View>
              </Card>
            ))
          )}
        </>
      )}
    </ScrollView>
  );
}
