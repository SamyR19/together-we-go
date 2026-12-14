import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { CalendarDays, Copy, Lightbulb, MessageCircle, Share2, Users, Wallet } from 'lucide-react-native';
import { useState } from 'react';
import { Platform, Pressable, ScrollView, Share, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AvatarStack } from '@/components/Avatar';
import { Glass, GlassGroup } from '@/components/glass/Glass';
import { HeaderActions } from '@/components/HeaderActions';
import { Icon } from '@/components/Icon';
import { Row } from '@/components/list/Row';
import { Section } from '@/components/list/Section';
import { Missing } from '@/components/trip/Missing';
import { AppText, Button, Card } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import type { Trip } from '@/domain/types';
import { balances, formatMoney, tripTotal } from '@/services/expenses';
import { nextStep, tripGradient, type NextStep } from '@/services/nextStep';
import { formatDateRange } from '@/services/time';
import { useTheme } from '@/theme';

/** TRIP PAGE: a colorful header, the one next step, then every tool. */
export default function TripPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = useTrip(id);
  const { state } = useStore();
  const { colors, spacing } = useTheme();
  if (!trip) return <Missing />;

  const owes = (balances(trip.expenses)[state.meId] ?? 0) < -0.005;
  const step = nextStep(trip, state.meId, owes);
  const fitDone = trip.members.filter((m) => m.groupFitDone).length;
  const go = (path: 'group-fit' | 'ideas' | 'plan' | 'wallet' | 'chat') => path === 'chat' ? router.push({ pathname: '/chat', params: { id: trip.id } }) : router.push(`/trip/${trip.id}/${path}`);

  return (
    <>
      <HeaderActions
        actions={[
          {
            sf: 'square.and.arrow.up',
            fallback: Share2,
            label: 'Invite friends',
            onPress: () => void Share.share({ message: `Join my trip "${trip.title}" on Together We Go. Code: ${trip.joinCode}` }),
          },
        ]}
      />
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        style={{ flex: 1, backgroundColor: colors.background }}
        contentContainerStyle={{ paddingBottom: spacing.xxxl * 2, gap: spacing.xl }}>
        <Hero trip={trip} />
        <View style={{ paddingHorizontal: spacing.lg, gap: spacing.xl }}>
          <NextStepCard step={step} onPress={() => go(stepTarget(step))} />
          <Section title="Plan together">
            <Row
              title="Group Fit"
              subtitle="When everyone's free, budget, and likes"
              value={`${fitDone} of ${trip.members.length}`}
              icon={{ sf: 'person.3.fill', fallback: Users, color: '#7C4DDB' }}
              onPress={() => go('group-fit')}
            />
            <Row
              title="Ideas"
              subtitle="Vote, then see what fits best"
              value={String(trip.places.length)}
              icon={{ sf: 'lightbulb.fill', fallback: Lightbulb, color: '#D9770B' }}
              onPress={() => go('ideas')}
            />
            <Row
              title="Plan"
              subtitle="The schedule, with backups"
              value={String(trip.itinerary.length)}
              icon={{ sf: 'calendar', fallback: CalendarDays, color: '#D7263D' }}
              onPress={() => go('plan')}
            />
            <Row
              title="Wallet"
              subtitle="Shared costs and who owes who"
              value={formatMoney(tripTotal(trip.expenses))}
              icon={{ sf: 'creditcard.fill', fallback: Wallet, color: '#1E8E4E' }}
              onPress={() => go('wallet')}
            />
            <Row
              title="Chat"
              subtitle={trip.messages.at(-1)?.body ?? 'Say hi to the group'}
              icon={{ sf: 'bubble.left.and.bubble.right.fill', fallback: MessageCircle, color: '#1D64D8' }}
              onPress={() => go('chat')}
            />
          </Section>
          {trip.updates.length > 0 ? (
            <Section title="What changed">
              {trip.updates
                .slice(-3)
                .reverse()
                .map((u) => (
                  <Row key={u.id} title={u.summary} />
                ))}
            </Section>
          ) : null}
        </View>
      </ScrollView>
    </>
  );
}

function stepTarget(step: NextStep): 'group-fit' | 'ideas' | 'plan' | 'wallet' | 'chat' {
  switch (step.kind) {
    case 'groupFit':
      return 'group-fit';
    case 'addIdeas':
    case 'vote':
    case 'plan':
      return 'ideas';
    case 'settle':
      return 'wallet';
    default:
      return 'plan';
  }
}

function Hero({ trip }: { trip: Trip }) {
  const { state } = useStore();
  const { spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const [copied, setCopied] = useState(false);
  const [from, to] = tripGradient(trip.id);
  const people = trip.members.map((m) => state.people[m.userId]).filter(Boolean);
  const top = Platform.OS === 'ios' ? insets.top + 52 : spacing.lg;

  return (
    <LinearGradient colors={[from, to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ paddingTop: top, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.lg }}>
      <AppText style={{ position: 'absolute', right: 8, bottom: 56, fontSize: 120, lineHeight: 140 }} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {trip.coverEmoji}
      </AppText>
      <View style={{ gap: 4, paddingRight: 120, paddingTop: spacing.xl }}>
        <AppText variant="caption" style={{ color: '#FFFFFF', textTransform: 'uppercase', letterSpacing: 0.6 }}>
          {formatDateRange(trip.startDate, trip.endDate)}
        </AppText>
        <AppText variant="display" style={{ color: '#FFFFFF' }}>
          {trip.title}
        </AppText>
        <AppText style={{ color: '#FFFFFF' }}>{trip.destination}</AppText>
      </View>
      <GlassGroup style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
        <Glass interactive style={{ borderRadius: radius.pill }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={copied ? `Join code ${trip.joinCode}, copied` : `Join code ${trip.joinCode}. Tap to copy.`}
            onPress={async () => {
              await Clipboard.setStringAsync(trip.joinCode);
              void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
              setCopied(true);
            }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 44, paddingHorizontal: spacing.lg }}>
            <Icon sf={copied ? 'checkmark' : 'doc.on.doc'} fallback={Copy} size={16} color="#1D64D8" />
            <AppText variant="label">{copied ? 'Copied!' : `Code ${trip.joinCode}`}</AppText>
          </Pressable>
        </Glass>
        <Glass style={{ borderRadius: radius.pill }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 44, paddingHorizontal: spacing.sm, paddingRight: spacing.lg }}>
            <AvatarStack people={people} size={28} max={5} />
            <AppText variant="label">{people.length} going</AppText>
          </View>
        </Glass>
      </GlassGroup>
    </LinearGradient>
  );
}

function NextStepCard({ step, onPress }: { step: NextStep; onPress: () => void }) {
  const { spacing } = useTheme();
  return (
    <Card style={{ gap: spacing.md, padding: spacing.xl }}>
      <AppText variant="caption" tone="primary" style={{ letterSpacing: 0.6 }}>
        NEXT STEP
      </AppText>
      <View style={{ gap: 4 }}>
        <AppText variant="heading">{step.title}</AppText>
        <AppText tone="muted">{step.detail}</AppText>
      </View>
      {step.kind !== 'done' ? <Button label={step.kind === 'groupFit' ? 'Start Group Fit' : 'Go'} size="lg" fullWidth onPress={onPress} /> : null}
    </Card>
  );
}
