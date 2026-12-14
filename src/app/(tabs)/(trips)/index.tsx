import { router, Stack } from 'expo-router';
import { Plus, Ticket } from 'lucide-react-native';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '@/components/glass/Glass';
import { BRAND_BLUE } from '@/components/glass/GlassButton';
import { TAB_BAR_SPACE } from '@/components/glass/GlassTabBar';
import { Icon } from '@/components/Icon';
import { SkyBackground } from '@/components/SkyBackground';
import { TripHeroCard } from '@/components/trip/TripHeroCard';
import { AppText, Button } from '@/components/ui';
import { useStore } from '@/data/store';
import { useTheme } from '@/theme';

const HERO = 300;

/**
 * TRIPS (home): a sky at the top with your numbers on glass, and a white
 * "My Trips" sheet that slides up over it as you scroll.
 */
export default function TripsHome() {
  const { state } = useStore();
  const { colors, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const ideaCount = state.trips.reduce((n, t) => n + t.places.length, 0);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
        <SkyBackground height={HERO + insets.top + 40}>
          <View style={{ position: 'absolute', top: insets.top + 70, left: 0, right: 0, alignItems: 'center' }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
            <AppText style={{ fontSize: 150, lineHeight: 176 }}>🌎</AppText>
          </View>
        </SkyBackground>
      </View>

      <ScrollView contentContainerStyle={{ paddingTop: insets.top + HERO, paddingBottom: TAB_BAR_SPACE }} showsVerticalScrollIndicator={false}>
        <View style={{ backgroundColor: colors.background, borderTopLeftRadius: 32, borderTopRightRadius: 32, borderCurve: 'continuous', minHeight: 600, padding: spacing.lg, paddingTop: spacing.xl, gap: spacing.lg }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
            <AppText variant="title" accessibilityRole="header">
              My Trips
            </AppText>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="New trip"
              onPress={() => router.push('/new-trip')}
              hitSlop={8}
              style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: BRAND_BLUE, alignItems: 'center', justifyContent: 'center' }}>
              <Icon sf="plus" fallback={Plus} size={22} color="#FFFFFF" />
            </Pressable>
          </View>

          {state.trips.length === 0 ? (
            <View style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl }}>
              <AppText style={{ fontSize: 64, lineHeight: 76 }} importantForAccessibility="no">
                🧳
              </AppText>
              <AppText variant="heading">No trips yet</AppText>
              <AppText tone="muted" style={{ textAlign: 'center' }}>
                Start one and invite friends with a code, or join a friend&apos;s trip.
              </AppText>
            </View>
          ) : (
            state.trips.map((t) => <TripHeroCard key={t.id} trip={t} onPress={() => router.push(`/trip/${t.id}`)} />)
          )}

          <View style={{ flexDirection: 'row', gap: spacing.md }}>
            <View style={{ flex: 1 }}>
              <Button label="Join with code" variant="secondary" fullWidth icon={<Icon sf="ticket" fallback={Ticket} size={18} color={colors.text} />} onPress={() => router.push('/join-trip')} />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Add a trip" variant="secondary" fullWidth icon={<Icon sf="plus.circle.fill" fallback={Plus} size={18} color={BRAND_BLUE} />} onPress={() => router.push('/new-trip')} />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Numbers on glass, floating over the sky */}
      <View style={{ position: 'absolute', top: insets.top + spacing.sm, left: spacing.lg }} pointerEvents="box-none">
        <Glass style={{ borderRadius: radius.pill }}>
          <View
            accessible
            accessibilityLabel={`${state.trips.length} trips, ${ideaCount} saved ideas`}
            style={{ flexDirection: 'row', gap: spacing.lg, paddingHorizontal: spacing.lg, minHeight: 40, alignItems: 'center' }}>
            <AppText variant="label">🧳 {state.trips.length}</AppText>
            <AppText variant="label">📍 {ideaCount}</AppText>
          </View>
        </Glass>
      </View>
    </View>
  );
}
