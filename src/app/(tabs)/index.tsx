import { router } from 'expo-router';
import { KeyRound, Plus } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { EmptyState } from '@/components/EmptyState';
import { TAB_BAR_SPACE } from '@/components/FloatingTabBar';
import { SkyBackground } from '@/components/SkyBackground';
import { TripCard } from '@/components/trip/TripCard';
import { AppText, Button, IconButton } from '@/components/ui';
import { useStore } from '@/data/store';
import { useTheme } from '@/theme';

/** HOME: your trips, on a white sheet that sits over a sky. */
export default function TripsHome() {
  const { state } = useStore();
  const { colors, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const me = state.people[state.meId];
  const ideaCount = state.trips.reduce((n, t) => n + t.places.length, 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: TAB_BAR_SPACE }}>
        <SkyBackground height={300 + insets.top}>
          <View style={{ paddingTop: insets.top + spacing.md, paddingHorizontal: spacing.lg, gap: spacing.lg }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <View
                accessible
                accessibilityLabel={`${state.trips.length} trips, ${ideaCount} saved ideas`}
                style={{
                  flexDirection: 'row',
                  gap: spacing.md,
                  backgroundColor: colors.surface,
                  borderRadius: radius.pill,
                  paddingHorizontal: spacing.lg,
                  paddingVertical: spacing.sm,
                }}>
                <AppText variant="label">🧳 {state.trips.length}</AppText>
                <AppText variant="label">📍 {ideaCount}</AppText>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Your profile"
                onPress={() => router.push('/profile')}
                hitSlop={8}>
                <Avatar person={me} size={48} />
              </Pressable>
            </View>
            <View style={{ alignItems: 'center', marginTop: spacing.md }}>
              <AppText style={{ fontSize: 96, lineHeight: 112 }} importantForAccessibility="no">
                🌎
              </AppText>
            </View>
          </View>
        </SkyBackground>

        <View
          style={{
            marginTop: -48,
            backgroundColor: colors.background,
            borderTopLeftRadius: radius.xl + 8,
            borderTopRightRadius: radius.xl + 8,
            padding: spacing.lg,
            gap: spacing.lg,
            minHeight: 400,
          }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <View>
              <AppText variant="title">My Trips</AppText>
              <AppText variant="small" tone="muted">
                Hi {me?.name ?? 'there'}! Pick up where your group left off.
              </AppText>
            </View>
            <IconButton
              accessibilityLabel="Start a new trip"
              onPress={() => router.push('/new-trip')}
              icon={
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
                  <Plus size={24} color={colors.onPrimary} strokeWidth={2.5} />
                </View>
              }
            />
          </View>

          {state.trips.length === 0 ? (
            <EmptyState
              emoji="🗺️"
              title="No trips yet"
              body="Start a trip and invite friends, or join one with a code."
            />
          ) : (
            state.trips.map((trip) => (
              <TripCard key={trip.id} trip={trip} onPress={() => router.push(`/trip/${trip.id}`)} />
            ))
          )}

          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <View style={{ flex: 1 }}>
              <Button
                label="Join trip"
                variant="secondary"
                size="lg"
                fullWidth
                icon={<KeyRound size={20} color={colors.text} />}
                onPress={() => router.push('/join-trip')}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Button
                label="New trip"
                variant="secondary"
                size="lg"
                fullWidth
                icon={<Plus size={20} color={colors.primary} />}
                onPress={() => router.push('/new-trip')}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
