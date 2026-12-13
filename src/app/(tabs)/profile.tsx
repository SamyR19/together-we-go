import { router } from 'expo-router';
import { Palette, RotateCcw } from 'lucide-react-native';
import { ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { TAB_BAR_SPACE } from '@/components/FloatingTabBar';
import { StatTile } from '@/components/StatTile';
import { AppText, Button, Card, StatusBadge } from '@/components/ui';
import { useStore } from '@/data/store';
import { useTheme } from '@/theme';

/** PROFILE: your stats, plus demo-mode tools. */
export default function Profile() {
  const { state, dispatch } = useStore();
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const me = state.people[state.meId];
  const ideas = state.trips.reduce((n, t) => n + t.places.filter((p) => p.submittedBy === state.meId).length, 0);
  const votes = state.trips.reduce((n, t) => n + t.votes.filter((v) => v.userId === state.meId).length, 0);

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ paddingTop: insets.top + spacing.xl, paddingHorizontal: spacing.lg, paddingBottom: TAB_BAR_SPACE, gap: spacing.lg }}>
      <View style={{ alignItems: 'center', gap: spacing.sm }}>
        <Avatar person={me} size={96} />
        <AppText variant="title" accessibilityRole="header">
          {me?.name ?? 'You'}
        </AppText>
        <StatusBadge status="flexible" label="Demo mode: saved on this phone only" />
      </View>

      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <StatTile value={state.trips.length} label="Trips" />
        <StatTile value={ideas} label="Ideas added" />
        <StatTile value={votes} label="Votes" />
      </View>

      <Card>
        <AppText variant="heading">What is demo mode?</AppText>
        <AppText tone="muted">
          Right now the app runs without an account. Your trips, votes, and costs are saved on this phone. The other people in the
          sample trip are pretend friends, so you can try every feature alone.
        </AppText>
      </Card>

      <Button
        label="See the design system"
        variant="secondary"
        fullWidth
        icon={<Palette size={20} color={colors.text} />}
        onPress={() => router.push('/design-system')}
      />
      <Button
        label="Reset the demo"
        variant="secondary"
        fullWidth
        icon={<RotateCcw size={20} color={colors.text} />}
        onPress={() => dispatch({ type: 'reset' })}
        accessibilityHint="Erases your changes and starts over from onboarding"
      />
    </ScrollView>
  );
}
