import { router } from 'expo-router';
import { Lightbulb, RotateCcw, ThumbsUp, Luggage } from 'lucide-react-native';
import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Row } from '@/components/list/Row';
import { Section } from '@/components/list/Section';
import { ScreenScroll } from '@/components/ScreenScroll';
import { AppText } from '@/components/ui';
import { useStore } from '@/data/store';
import { useTheme } from '@/theme';

/** PROFILE: you, your numbers, and demo tools. */
export default function Profile() {
  const { state, dispatch } = useStore();
  const { spacing } = useTheme();
  const me = state.people[state.meId];
  const ideas = state.trips.reduce((n, t) => n + t.places.filter((p) => p.submittedBy === state.meId).length, 0);
  const votes = state.trips.reduce((n, t) => n + t.votes.filter((v) => v.userId === state.meId).length, 0);

  return (
    <ScreenScroll>
      <View style={{ alignItems: 'center', gap: spacing.sm, paddingTop: spacing.md }}>
        {me ? <Avatar person={me} size={88} /> : null}
        <AppText variant="title">{me?.name ?? 'You'}</AppText>
        <AppText tone="muted">Demo mode · saved on this phone</AppText>
      </View>

      <Section title="Your numbers">
        <Row title="Trips" value={String(state.trips.length)} icon={{ sf: 'suitcase.fill', fallback: Luggage, color: '#1D64D8' }} />
        <Row title="Ideas you added" value={String(ideas)} icon={{ sf: 'lightbulb.fill', fallback: Lightbulb, color: '#D9770B' }} />
        <Row title="Votes" value={String(votes)} icon={{ sf: 'hand.thumbsup.fill', fallback: ThumbsUp, color: '#1E8E4E' }} />
      </Section>

      <Section
        title="Demo"
        footer="Right now the app runs without an account. The other people in the sample trip are pretend friends, so one person can try every feature.">
        <Row
          title="Reset the demo"
          destructive
          icon={{ sf: 'arrow.counterclockwise', fallback: RotateCcw, color: '#C0262D' }}
          accessibilityHint="Erases your changes and starts over"
          onPress={() => {
            dispatch({ type: 'reset' });
            router.replace('/onboarding');
          }}
        />
      </Section>
    </ScreenScroll>
  );
}
