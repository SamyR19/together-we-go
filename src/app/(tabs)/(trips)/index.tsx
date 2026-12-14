import { router } from 'expo-router';
import { Plus, Ticket } from 'lucide-react-native';
import { View } from 'react-native';

import { GlassButton } from '@/components/glass/GlassButton';
import { HeaderActions } from '@/components/HeaderActions';
import { ScreenScroll } from '@/components/ScreenScroll';
import { TripHeroCard } from '@/components/trip/TripHeroCard';
import { AppText } from '@/components/ui';
import { useStore } from '@/data/store';
import { useTheme } from '@/theme';

/** TRIPS: every trip you're in, biggest first. */
export default function TripsHome() {
  const { state } = useStore();
  const { spacing } = useTheme();
  const me = state.people[state.meId];

  return (
    <>
      <HeaderActions
        actions={[
          { sf: 'ticket', fallback: Ticket, label: 'Join a trip with a code', onPress: () => router.push('/join-trip') },
          { sf: 'plus', fallback: Plus, label: 'New trip', onPress: () => router.push('/new-trip'), prominent: true },
        ]}
      />
      <ScreenScroll>
        <AppText tone="muted">Hi {me?.name ?? 'there'}! Here&apos;s where your group left off.</AppText>
        {state.trips.length === 0 ? (
          <View style={{ alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.xxxl }}>
            <AppText style={{ fontSize: 64, lineHeight: 76 }} importantForAccessibility="no">
              🧳
            </AppText>
            <AppText variant="heading" style={{ textAlign: 'center' }}>
              No trips yet
            </AppText>
            <AppText tone="muted" style={{ textAlign: 'center' }}>
              Start one and invite your friends with a code, or join a friend&apos;s trip.
            </AppText>
            <GlassButton label="New trip" prominent icon={{ sf: 'plus', fallback: Plus }} onPress={() => router.push('/new-trip')} />
            <GlassButton label="Join with a code" icon={{ sf: 'ticket', fallback: Ticket }} onPress={() => router.push('/join-trip')} />
          </View>
        ) : (
          state.trips.map((t) => <TripHeroCard key={t.id} trip={t} onPress={() => router.push(`/trip/${t.id}`)} />)
        )}
      </ScreenScroll>
    </>
  );
}
