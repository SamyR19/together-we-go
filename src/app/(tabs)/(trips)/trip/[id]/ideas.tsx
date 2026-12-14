import { router, useLocalSearchParams } from 'expo-router';
import { CalendarPlus, Handshake, Lightbulb, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { HeaderActions } from '@/components/HeaderActions';
import { Row } from '@/components/list/Row';
import { Section } from '@/components/list/Section';
import { ScreenScroll } from '@/components/ScreenScroll';
import { Missing } from '@/components/trip/Missing';
import { PlaceMeta } from '@/components/trip/PlaceMeta';
import { ScoreBar } from '@/components/trip/ScoreBar';
import { VoteButtons } from '@/components/trip/VoteButtons';
import { IconTile } from '@/components/IconTile';
import { AppText, Button, Card, StatusBadge } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import { PLACE_CATEGORIES } from '@/domain/categories';
import { isTie, rankOptions, WEIGHTS, type ScoredOption } from '@/services/decision';
import { useTheme } from '@/theme';

const PART_NAMES: Record<keyof typeof WEIGHTS, string> = {
  schedule: 'Schedule fit',
  budget: 'Budget fit',
  votes: 'Votes',
  practical: 'Time needed',
  fairness: 'Group interests',
};

/**
 * IDEAS: every idea in one ranked list. Vote right on the card.
 * The ranking explains itself ("Ranked high because..."). The app never
 * decides for you; you add the winners to the plan.
 */
export default function Ideas() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = useTrip(id);
  const { spacing } = useTheme();
  if (!trip) return <Missing />;

  const { fits, doesNotFit } = rankOptions(trip);
  const planned = new Set(trip.itinerary.map((i) => i.placeId));
  const addIdea = () => router.push({ pathname: '/add-idea', params: { id: trip.id } });

  return (
    <>
      <HeaderActions actions={[{ sf: 'plus', fallback: Plus, label: 'Add an idea', onPress: addIdea, prominent: true }]} />
      <ScreenScroll>
        <AppText tone="muted">Ranked by what fits the whole group: schedule, budget, votes, time, and interests.</AppText>

        {trip.places.length === 0 ? (
          <Card style={{ alignItems: 'center', gap: spacing.md, padding: spacing.xl }}>
            <IconTile sf="lightbulb.fill" lucide={Lightbulb} color="#E0A100" size={64} />
            <AppText variant="heading">No ideas yet</AppText>
            <AppText tone="muted" style={{ textAlign: 'center' }}>
              Paste a TikTok, Instagram, YouTube, or Maps link. We keep the link so anyone can open it.
            </AppText>
            <Button label="Add the first idea" size="lg" fullWidth onPress={addIdea} />
          </Card>
        ) : null}

        {isTie(fits) ? (
          <Card>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <IconTile sf="equal.circle.fill" lucide={Handshake} color="#8E4FD6" size={28} />
              <AppText variant="bodyStrong">It&apos;s a tie at the top</AppText>
            </View>
            <AppText variant="small" tone="muted">
              More &quot;yes&quot; votes wins, then the cheaper one, then A to Z. Anyone who hasn&apos;t voted can break it.
            </AppText>
          </Card>
        ) : null}

        <View style={{ gap: spacing.md }}>
          {fits.map((o, i) => (
            <IdeaCard key={o.place.id} option={o} rank={i + 1} tripId={trip.id} planned={planned.has(o.place.id)} />
          ))}
        </View>

        {doesNotFit.length > 0 ? (
          <Section title="Set aside" footer="These hit someone's private hard no, or cost more than the group's budget. Nobody sees whose.">
            {doesNotFit.map((o) => (
              <Row key={o.place.id} title={o.place.name} subtitle={o.excludedReason} leading={<IconTile {...PLACE_CATEGORIES[o.place.category]} size={30} />} />
            ))}
          </Section>
        ) : null}
      </ScreenScroll>
    </>
  );
}

function IdeaCard({ option, rank, tripId, planned }: { option: ScoredOption; rank: number; tripId: string; planned: boolean }) {
  const { state, dispatch } = useStore();
  const trip = useTrip(tripId)!;
  const { colors, spacing } = useTheme();
  const [open, setOpen] = useState(false);
  const myVote = trip.votes.find((v) => v.placeId === option.place.id && v.userId === state.meId)?.choice;
  const { tally } = option;
  const top = rank === 1;

  return (
    <Card style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
        <View
          accessible
          accessibilityLabel={`Rank ${rank}`}
          style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: top ? '#1D64D8' : colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' }}>
          <AppText variant="label" style={{ color: top ? '#FFFFFF' : colors.text }}>
            {rank}
          </AppText>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="heading" numberOfLines={2}>
            {option.place.name}
          </AppText>
          <PlaceMeta place={option.place} />
        </View>
      </View>

      <ScoreBar score={option.score ?? 0} />
      <AppText variant="small">{option.why}</AppText>

      <VoteButtons value={myVote} placeName={option.place.name} onChange={(choice) => dispatch({ type: 'vote', tripId, placeId: option.place.id, choice })} />

      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.sm }}>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: open }}
          onPress={() => setOpen(!open)}
          hitSlop={8}
          style={{ minHeight: 44, justifyContent: 'center' }}>
          <AppText variant="label" tone="primary">
            {open ? 'Hide details' : 'Why this score?'}
          </AppText>
        </Pressable>
        {planned ? (
          <StatusBadge status="confirmed" label="In the plan" />
        ) : (
          <Button
            label="Add to plan"
            variant="secondary"
            icon={<CalendarPlus size={18} color={colors.text} />}
            onPress={() => router.push({ pathname: '/add-to-plan', params: { id: tripId, placeId: option.place.id } })}
          />
        )}
      </View>

      {open ? (
        <View style={{ gap: 6, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.md }}>
          {(Object.keys(WEIGHTS) as (keyof typeof WEIGHTS)[]).map((k) => (
            <View key={k} style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
              <AppText variant="small">{PART_NAMES[k]}</AppText>
              <AppText variant="small" tone="muted">
                {Math.round(option.parts[k] * WEIGHTS[k])} of {WEIGHTS[k]}
              </AppText>
            </View>
          ))}
          <AppText variant="small" tone="muted">
            {tally.yes} yes · {tally.maybe} maybe · {tally.no} pass · {trip.members.length - tally.voted} not voted
          </AppText>
          {option.tradeOff ? (
            <AppText variant="small" tone="muted">
              Trade-off: {option.tradeOff}
            </AppText>
          ) : null}
        </View>
      ) : null}
    </Card>
  );
}
