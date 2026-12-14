import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Row } from '@/components/list/Row';
import { Section } from '@/components/list/Section';
import { ScreenScroll } from '@/components/ScreenScroll';
import { Missing } from '@/components/trip/Missing';
import { AppText, Button, Card, TextField } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import { formatMoney } from '@/services/expenses';
import { buildRecap, FAVORITE_PREFIX } from '@/services/recap';
import { useTheme } from '@/theme';

const VERDICT = {
  under: 'Under the group budget. Nice saving!',
  within: 'Right inside the group budget.',
  over: 'Over the group budget. Worth talking about for next time.',
};

/**
 * TRIP RECAP (US-31): what you did, what the group loved, what it cost
 * compared with the budget, and everyone's favorite moment.
 * Favorite moments are posted to the trip chat so the whole group sees them.
 */
export default function Recap() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = useTrip(id);
  const { state, dispatch } = useStore();
  const { spacing } = useTheme();
  const [moment, setMoment] = useState('');
  const [error, setError] = useState<string>();
  if (!trip) return <Missing />;

  const recap = buildRecap(trip);
  const mine = recap.favorites.filter((f) => f.userId === state.meId).at(-1);

  const share = () => {
    const text = moment.trim();
    if (text.length < 3) return setError('Write at least a few words.');
    if (text.length > 280) return setError('Keep it under 280 characters.');
    dispatch({ type: 'sendMessage', tripId: trip.id, body: `${FAVORITE_PREFIX}${text}` });
    setMoment('');
    setError(undefined);
  };

  return (
    <ScreenScroll>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <Stat value={`${recap.done.length} of ${recap.planned}`} label="Plans done" />
        <Stat value={formatMoney(recap.spent)} label="Spent in all" />
      </View>

      <Section title="What you did" footer={recap.done.length === 0 ? 'Mark plans "Done" on the Plan screen and they show up here.' : undefined}>
        {recap.done.length === 0 ? <Row title="Nothing marked done yet" /> : recap.done.map((d) => <Row key={d.placeId} title={d.name} />)}
      </Section>

      <Section title="Group favorites" footer="The ideas with the most Yes votes.">
        {recap.topVoted.length === 0 ? (
          <Row title="No votes yet" />
        ) : (
          recap.topVoted.map((t) => <Row key={t.placeId} title={t.name} value={`${t.yes} yes`} />)
        )}
      </Section>

      <Card style={{ gap: spacing.sm }}>
        <AppText variant="heading">Money</AppText>
        <AppText>
          {formatMoney(recap.perPersonPerDay)} per person per day.
          {recap.budget ? ` The group's budget was ${formatMoney(recap.budget.min)} to ${formatMoney(recap.budget.max)} per person per day.` : ''}
        </AppText>
        <AppText variant="small" tone="muted">
          {recap.budgetVerdict ? VERDICT[recap.budgetVerdict] : 'The budget stays hidden until 3 people fill out Group Fit.'}
        </AppText>
      </Card>

      <Card style={{ gap: spacing.md }}>
        <AppText variant="heading">Favorite moments</AppText>
        {recap.favorites.length === 0 ? (
          <AppText tone="muted">Nobody has shared one yet. Be the first!</AppText>
        ) : (
          recap.favorites.map((f, i) => {
            const person = state.people[f.userId];
            return (
              <View key={`${f.userId}-${i}`} style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-start' }}>
                {person ? <Avatar person={person} size={32} /> : null}
                <View style={{ flex: 1 }}>
                  <AppText variant="bodyStrong">{person?.name ?? 'Someone'}</AppText>
                  <AppText>{f.text}</AppText>
                </View>
              </View>
            );
          })
        )}
        <TextField
          label={mine ? 'Add another favorite moment' : 'Your favorite moment'}
          placeholder="The deep-dish pizza at midnight"
          value={moment}
          onChangeText={(t) => {
            setMoment(t);
            setError(undefined);
          }}
          errorText={error}
          maxLength={300}
        />
        <Button label="Share with the group" fullWidth onPress={share} accessibilityHint="Posts it in the trip chat" />
      </Card>
    </ScreenScroll>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  const { spacing } = useTheme();
  return (
    <Card style={{ flex: 1, alignItems: 'center', paddingVertical: spacing.lg }}>
      <View accessible accessibilityLabel={`${value} ${label}`} style={{ alignItems: 'center' }}>
        <AppText variant="title">{value}</AppText>
        <AppText variant="small" tone="muted">
          {label}
        </AppText>
      </View>
    </Card>
  );
}
