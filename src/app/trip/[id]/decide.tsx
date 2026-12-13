import { router, useLocalSearchParams } from 'expo-router';
import { CalendarPlus } from 'lucide-react-native';
import { useState } from 'react';
import { View } from 'react-native';

import { EmptyState } from '@/components/EmptyState';
import { SectionHeader } from '@/components/SectionHeader';
import { Missing } from '@/components/trip/Missing';
import { PlaceMeta } from '@/components/trip/PlaceMeta';
import { ScoreBar } from '@/components/trip/ScoreBar';
import { VoteButtons } from '@/components/trip/VoteButtons';
import { AppText, Button, Card, Screen, StatusBadge } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import { isTie, rankOptions, WEIGHTS, type ScoredOption } from '@/services/decision';
import { useTheme } from '@/theme';

const PART_NAMES: Record<keyof typeof WEIGHTS, string> = {
  schedule: 'Schedule fit',
  budget: 'Budget fit',
  votes: 'Votes',
  practical: 'Time needed',
  fairness: 'Group interests',
};

/** DECISION ROOM: ideas ranked by how well they fit the group, with the reason why. */
export default function DecisionRoom() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = useTrip(id);
  const { spacing, colors } = useTheme();
  if (!trip) return <Missing />;

  const { fits, doesNotFit } = rankOptions(trip);
  const plannedIds = new Set(trip.itinerary.map((i) => i.placeId));

  return (
    <Screen>
      <AppText tone="muted">
        Ranked by schedule (35%), budget (25%), votes (20%), time needed (10%), and group interests (10%). The app
        never decides for you. You add the winners to the plan.
      </AppText>

      {trip.places.length === 0 ? (
        <EmptyState
          emoji="🗳️"
          title="Nothing to decide yet"
          body="Add some ideas first."
          action={<Button label="Add an idea" fullWidth onPress={() => router.push(`/trip/${trip.id}/add-idea`)} />}
        />
      ) : null}

      {isTie(fits) ? (
        <Card style={{ backgroundColor: colors.status.backup.bg, borderColor: colors.status.backup.bg }}>
          <AppText variant="bodyStrong">🤝 It&apos;s a tie at the top</AppText>
          <AppText variant="small">
            Tie rule: more &quot;yes&quot; votes wins, then the cheaper one, then A to Z. Ask anyone who hasn&apos;t voted
            to break it.
          </AppText>
        </Card>
      ) : null}

      {fits.map((option, i) => (
        <OptionCard key={option.place.id} option={option} rank={i + 1} tripId={trip.id} planned={plannedIds.has(option.place.id)} />
      ))}

      {doesNotFit.length > 0 ? (
        <View style={{ gap: spacing.md }}>
          <SectionHeader title="Doesn't fit" detail={`${doesNotFit.length}`} />
          {doesNotFit.map((o) => (
            <Card key={o.place.id} style={{ opacity: 0.9 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm }}>
                <AppText variant="bodyStrong" style={{ flex: 1 }}>
                  {o.place.name}
                </AppText>
                <StatusBadge status="conflict" label="Doesn't fit" />
              </View>
              <AppText variant="small">{o.excludedReason}</AppText>
            </Card>
          ))}
        </View>
      ) : null}
    </Screen>
  );
}

function OptionCard({ option, rank, tripId, planned }: { option: ScoredOption; rank: number; tripId: string; planned: boolean }) {
  const { state, dispatch } = useStore();
  const trip = useTrip(tripId)!;
  const { colors, spacing } = useTheme();
  const [open, setOpen] = useState(false);
  const myVote = trip.votes.find((v) => v.placeId === option.place.id && v.userId === state.meId)?.choice;
  const { tally } = option;

  return (
    <Card>
      <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'flex-start' }}>
        <View
          style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: rank === 1 ? colors.primary : colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' }}
          accessible
          accessibilityLabel={`Rank ${rank}`}>
          <AppText variant="bodyStrong" style={{ color: rank === 1 ? colors.onPrimary : colors.text }}>
            {rank}
          </AppText>
        </View>
        <View style={{ flex: 1, gap: spacing.xs }}>
          <AppText variant="heading">{option.place.name}</AppText>
          <PlaceMeta place={option.place} />
        </View>
      </View>
      <ScoreBar score={option.score ?? 0} />
      <AppText>{option.why}</AppText>
      {option.tradeOff ? (
        <AppText variant="small" tone="muted">
          Trade-off: {option.tradeOff}
        </AppText>
      ) : null}
      <AppText variant="small" tone="muted">
        👍 {tally.yes} yes · 🤔 {tally.maybe} maybe · 👎 {tally.no} no · {trip.members.length - tally.voted} not voted
      </AppText>

      <Button label={open ? 'Hide score details' : 'Why this score?'} variant="ghost" onPress={() => setOpen(!open)} accessibilityState={{ expanded: open }} />
      {open ? (
        <View style={{ gap: 4 }}>
          {(Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).map((k) => (
            <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <AppText variant="small">{PART_NAMES[k]}</AppText>
              <AppText variant="small" tone="muted">
                {Math.round(option.parts[k] * WEIGHTS[k])} of {WEIGHTS[k]} points
              </AppText>
            </View>
          ))}
        </View>
      ) : null}

      <VoteButtons
        value={myVote}
        placeName={option.place.name}
        onChange={(choice) => dispatch({ type: 'vote', tripId, placeId: option.place.id, choice })}
      />
      {planned ? (
        <StatusBadge status="confirmed" label="In the plan" />
      ) : (
        <Button
          label="Add to plan"
          variant="secondary"
          fullWidth
          icon={<CalendarPlus size={18} color={colors.text} />}
          onPress={() => router.push({ pathname: '/trip/[id]/add-to-plan', params: { id: tripId, placeId: option.place.id } })}
        />
      )}
    </Card>
  );
}
