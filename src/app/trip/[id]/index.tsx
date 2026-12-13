import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { ChevronLeft, Copy } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { Pressable, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AvatarStack } from '@/components/Avatar';
import { Missing } from '@/components/trip/Missing';
import { SectionHeader } from '@/components/SectionHeader';
import { SkyBackground } from '@/components/SkyBackground';
import { AppText, Button, Card, IconButton, StatusBadge } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import { rankOptions } from '@/services/decision';
import { balances, formatMoney, tripTotal } from '@/services/expenses';
import { buildSnapshot } from '@/services/groupFit';
import { findConflicts } from '@/services/itinerary';
import { formatDateRange } from '@/services/time';
import { useTheme } from '@/theme';

/** TRIP OVERVIEW: the hub. Shows what to do next, and links to every part of the trip. */
export default function TripHub() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = useTrip(id);
  const { state } = useStore();
  const { colors, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const [copied, setCopied] = useState(false);

  if (!trip) return <Missing />;

  const me = state.meId;
  const people = trip.members.map((m) => state.people[m.userId]).filter(Boolean);
  const myFitDone = trip.members.find((m) => m.userId === me)?.groupFitDone ?? false;
  const snap = buildSnapshot(trip);
  const { fits } = rankOptions(trip);
  const unvoted = trip.places.filter((p) => !trip.votes.some((v) => v.placeId === p.id && v.userId === me));
  const planned = trip.itinerary.filter((i) => i.status !== 'backup').length;
  const backups = trip.itinerary.filter((i) => i.status === 'backup').length;
  const conflicts = findConflicts(trip.itinerary).length;
  const myBalance = balances(trip.expenses)[me] ?? 0;
  const lastMessage = trip.messages[trip.messages.length - 1];
  const go = (path: string) => router.push(`/trip/${trip.id}/${path}` as never);

  // The "next step" card walks people through the hero loop in order.
  const next = !myFitDone
    ? { title: 'Fill out Group Fit', body: 'Takes 1 minute. Your budget stays private.', cta: 'Start Group Fit', path: 'group-fit' }
    : unvoted.length > 0
      ? { title: `Vote on ${unvoted.length} idea${unvoted.length === 1 ? '' : 's'}`, body: 'Your votes help rank the options.', cta: 'Open Decision Room', path: 'decide' }
      : { title: 'Build the plan', body: 'Add the winners to the itinerary, with backups.', cta: 'Open the plan', path: 'plan' };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView contentContainerStyle={{ paddingBottom: insets.bottom + spacing.xl }}>
        <SkyBackground height={250 + insets.top}>
          <View style={{ paddingTop: insets.top + spacing.xs, paddingHorizontal: spacing.md }}>
            <IconButton
              accessibilityLabel="Back to trips"
              onPress={() => router.back()}
              icon={
                <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' }}>
                  <ChevronLeft size={26} color={colors.text} />
                </View>
              }
            />
          </View>
          <View style={{ alignItems: 'center' }}>
            <AppText style={{ fontSize: 80, lineHeight: 96 }} importantForAccessibility="no">
              {trip.coverEmoji}
            </AppText>
          </View>
        </SkyBackground>

        <View
          style={{
            marginTop: -40,
            backgroundColor: colors.background,
            borderTopLeftRadius: radius.xl + 8,
            borderTopRightRadius: radius.xl + 8,
            padding: spacing.lg,
            gap: spacing.lg,
          }}>
          <View style={{ gap: spacing.xs }}>
            <AppText variant="title">{trip.title}</AppText>
            <AppText tone="muted">
              {trip.destination} · {formatDateRange(trip.startDate, trip.endDate)}
            </AppText>
          </View>

          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: spacing.sm }}>
            <AvatarStack people={people} size={36} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Join code ${trip.joinCode.split('').join(' ')}. Tap to copy.`}
              onPress={async () => {
                await Clipboard.setStringAsync(trip.joinCode);
                void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
                setCopied(true);
              }}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.xs,
                minHeight: 44,
                paddingHorizontal: spacing.md,
                borderRadius: radius.pill,
                backgroundColor: colors.surface,
                borderWidth: 1,
                borderColor: colors.border,
              }}>
              <Copy size={16} color={colors.text} />
              <AppText variant="label">{copied ? 'Copied!' : `Code ${trip.joinCode}`}</AppText>
            </Pressable>
          </View>

          <Card style={{ backgroundColor: colors.status.flexible.bg, borderColor: colors.status.flexible.bg }}>
            <AppText variant="caption" style={{ color: colors.status.flexible.fg }}>
              NEXT STEP
            </AppText>
            <AppText variant="heading">{next.title}</AppText>
            <AppText tone="muted">{next.body}</AppText>
            <Button label={next.cta} size="lg" fullWidth onPress={() => go(next.path)} />
          </Card>

          <SectionHeader title="Plan together" />
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
            <Tile emoji="🧭" title="Group Fit" line={`${snap.responses} of ${snap.memberCount} answered`} onPress={() => go('group-fit')} />
            <Tile emoji="💡" title="Ideas" line={`${trip.places.length} saved`} onPress={() => go('ideas')} />
            <Tile
              emoji="🗳️"
              title="Decide"
              line={fits[0] ? `Top: ${fits[0].place.name}` : 'No ideas yet'}
              onPress={() => go('decide')}
            />
            <Tile
              emoji="🗓️"
              title="Plan"
              line={conflicts ? `${conflicts} time conflict${conflicts > 1 ? 's' : ''}` : `${planned} plans, ${backups} backups`}
              badge={conflicts ? <StatusBadge status="conflict" /> : undefined}
              onPress={() => go('plan')}
            />
            <Tile
              emoji="💸"
              title="Wallet"
              line={
                myBalance < 0
                  ? `You owe ${formatMoney(-myBalance)}`
                  : myBalance > 0
                    ? `You're owed ${formatMoney(myBalance)}`
                    : `${formatMoney(tripTotal(trip.expenses))} total`
              }
              onPress={() => go('wallet')}
            />
            <Tile
              emoji="💬"
              title="Chat"
              line={lastMessage ? `${state.people[lastMessage.senderId]?.name ?? 'Someone'}: ${lastMessage.body}` : 'Say hi!'}
              onPress={() => go('chat')}
            />
          </View>

          <SectionHeader title="What's new" />
          <Card>
            {trip.updates.length === 0 ? (
              <AppText tone="muted">Updates like decisions and backup swaps show up here.</AppText>
            ) : (
              trip.updates.slice(0, 5).map((u) => (
                <View key={u.id} style={{ flexDirection: 'row', gap: spacing.sm, paddingVertical: spacing.xs }}>
                  <AppText importantForAccessibility="no">
                    {u.kind === 'backup_swap' ? '🔁' : u.kind === 'decision' ? '✅' : u.kind === 'new_member' ? '👋' : '💡'}
                  </AppText>
                  <AppText style={{ flex: 1 }}>{u.summary}</AppText>
                </View>
              ))
            )}
          </Card>
        </View>
      </ScrollView>
    </View>
  );
}

function Tile({ emoji, title, line, onPress, badge }: { emoji: string; title: string; line: string; onPress: () => void; badge?: ReactNode }) {
  const { spacing } = useTheme();
  return (
    <View style={{ width: '47%', flexGrow: 1 }}>
      <Card onPress={onPress} accessibilityLabel={`${title}. ${line}`} style={{ minHeight: 128, gap: spacing.xs }}>
        <AppText style={{ fontSize: 28, lineHeight: 34 }} importantForAccessibility="no">
          {emoji}
        </AppText>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="small" tone="muted" numberOfLines={2}>
          {line}
        </AppText>
        {badge}
      </Card>
    </View>
  );
}
