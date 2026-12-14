import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { CalendarDays, Copy, Lightbulb, MessageCircle, Share2, Star, UserRound, Users, Wallet } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, ScrollView, Share, View } from 'react-native';

import { AvatarStack } from '@/components/Avatar';
import { Glass, GlassGroup } from '@/components/glass/Glass';
import { HeaderActions } from '@/components/HeaderActions';
import { Icon } from '@/components/Icon';
import { Row } from '@/components/list/Row';
import { Section } from '@/components/list/Section';
import { Missing } from '@/components/trip/Missing';
import { CoverBadge } from '@/components/IconTile';
import { AppText, Button, Card } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import { inviteMessage } from '@/services/invite';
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
  const [from, to] = tripGradient(trip.id);
  const go = (path: 'group-fit' | 'ideas' | 'plan' | 'wallet' | 'chat') => path === 'chat' ? router.push({ pathname: '/chat', params: { id: trip.id } }) : router.push(`/trip/${trip.id}/${path}`);

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <HeaderActions
        actions={[
          {
            sf: 'square.and.arrow.up',
            fallback: Share2,
            label: 'Invite friends',
            onPress: () => void Share.share({ message: inviteMessage(trip, Linking.createURL('/join-trip', { queryParams: { code: trip.joinCode } })) }),
          },
        ]}
      />
      {/* The trip's colors sit behind everything, up under the glass back button (like the sky on the home screen). */}
      <LinearGradient colors={[from, to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 640 }} />
      <ScrollView contentInsetAdjustmentBehavior="automatic" style={{ flex: 1 }} contentContainerStyle={{ flexGrow: 1 }}>
        <Hero trip={trip} />
        {/* The tools slide up over the colors on a rounded sheet. */}
        <View
          style={{
            flexGrow: 1,
            backgroundColor: colors.background,
            borderTopLeftRadius: 32,
            borderTopRightRadius: 32,
            borderCurve: 'continuous',
            paddingTop: spacing.xl,
            paddingHorizontal: spacing.lg,
            paddingBottom: spacing.xxxl * 2,
            gap: spacing.xl,
          }}>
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
              title="People"
              subtitle="Who's going, invite, or leave"
              value={String(trip.members.length)}
              icon={{ sf: 'person.2.fill', fallback: UserRound, color: '#0E8A8A' }}
              onPress={() => router.push(`/trip/${trip.id}/people`)}
            />
            <Row
              title="Recap"
              subtitle="What you did, favorites, and what it cost"
              icon={{ sf: 'star.fill', fallback: Star, color: '#E0A100' }}
              onPress={() => router.push(`/trip/${trip.id}/recap`)}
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
    </View>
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
  const [copied, setCopied] = useState(false);
  const people = trip.members.map((m) => state.people[m.userId]).filter(Boolean);

  return (
    <View style={{ paddingTop: spacing.md, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl, gap: spacing.lg }}>
      <View style={{ position: 'absolute', right: spacing.lg, top: spacing.md }}>
        <CoverBadge cover={trip.cover} size={96} />
      </View>
      <View style={{ gap: 4, paddingRight: 120, minHeight: 96, justifyContent: 'flex-end' }}>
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
        <Glass interactive style={{ borderRadius: radius.pill }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${people.length} going. See everyone.`}
            onPress={() => router.push(`/trip/${trip.id}/people`)}
            style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 44, paddingHorizontal: spacing.sm, paddingRight: spacing.lg }}>
            <AvatarStack people={people} size={28} max={5} />
            <AppText variant="label">{people.length} going</AppText>
          </Pressable>
        </Glass>
      </GlassGroup>
    </View>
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
