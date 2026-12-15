import { router, useLocalSearchParams } from 'expo-router';
import { ArrowRight, Banknote, Plus } from 'lucide-react-native';
import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { EmptyState } from '@/components/EmptyState';
import { SectionHeader } from '@/components/SectionHeader';
import { StatTile } from '@/components/StatTile';
import { Missing } from '@/components/trip/Missing';
import { IconTile } from '@/components/IconTile';
import { AppText, Button, Card, StatusBadge } from '@/components/ui';
import { HeaderActions } from '@/components/HeaderActions';
import { ScreenScroll } from '@/components/ScreenScroll';
import { useStore, useTrip } from '@/data/store';
import { EXPENSE_CATEGORIES } from '@/domain/categories';
import { balances, formatMoney, settleUp, tripTotal } from '@/services/expenses';
import { useTheme } from '@/theme';

/** TRIP WALLET: shared costs, fair splits, and who owes whom. */
export default function Wallet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = useTrip(id);
  const { state, dispatch } = useStore();
  const { colors, spacing } = useTheme();
  if (!trip) return <Missing />;

  const me = state.meId;
  const bal = balances(trip.expenses);
  const transfers = settleUp(bal);
  const mine = bal[me] ?? 0;
  const name = (uid: string, start = true) => (uid === me ? (start ? 'You' : 'you') : (state.people[uid]?.name ?? 'Someone'));

  const addExpense = () => router.push({ pathname: '/add-expense', params: { id: trip.id } });
  return (
    <>
      <HeaderActions actions={[{ sf: 'plus', fallback: Plus, label: 'Add an expense', onPress: addExpense }]} />
      <ScreenScroll>
      <View style={{ flexDirection: 'row', gap: spacing.md }}>
        <StatTile value={formatMoney(tripTotal(trip.expenses))} label="Trip total" />
        <StatTile value={formatMoney(Math.abs(mine))} label={mine < 0 ? 'You owe' : mine > 0 ? "You're owed" : 'All square'} />
      </View>


      <SectionHeader title="Settle up" detail={transfers.length ? `${transfers.length} payment${transfers.length > 1 ? 's' : ''}` : undefined} />
      {transfers.length === 0 ? (
        <Card>
          <StatusBadge status="confirmed" label="Everyone is square" />
        </Card>
      ) : (
        transfers.map((t) => (
          <Card key={`${t.from}-${t.to}`}>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}
              accessible
              accessibilityLabel={`${name(t.from)} ${t.from === me ? 'pay' : 'pays'} ${name(t.to, false)} ${formatMoney(t.amount)}`}>
              <Avatar person={state.people[t.from]} size={36} />
              <ArrowRight size={18} color={colors.textMuted} />
              <Avatar person={state.people[t.to]} size={36} />
              <AppText style={{ flex: 1 }}>
                {name(t.from)} {t.from === me ? 'pay' : 'pays'} {name(t.to, false)}
              </AppText>
              <AppText variant="bodyStrong">{formatMoney(t.amount)}</AppText>
            </View>
            {t.from === me || t.to === me ? (
              <Button
                label="Mark as paid"
                variant="secondary"
                fullWidth
                onPress={() => dispatch({ type: 'settleBetween', tripId: trip.id, from: t.from, to: t.to })}
              />
            ) : null}
          </Card>
        ))
      )}
      <AppText variant="caption" tone="muted">
        We use the fewest payments possible. Pay each other with any app you like; then tap &quot;Mark as paid.&quot;
      </AppText>

      <SectionHeader title="Expenses" />
      {trip.expenses.length === 0 ? (
        <EmptyState icon={{ sf: 'banknote.fill', lucide: Banknote, color: '#2E9B57' }} title="No expenses yet" body="Add the first one, like tickets or the Airbnb." />
      ) : (
        trip.expenses.map((e) => {
          const myShare = e.shares.find((s) => s.userId === me);
          return (
            <Card key={e.id}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.sm }}>
                <IconTile {...EXPENSE_CATEGORIES[e.category]} size={32} />
                <AppText variant="bodyStrong" style={{ flex: 1 }}>
                  {e.title}
                </AppText>
                <AppText variant="bodyStrong">{formatMoney(e.amount)}</AppText>
              </View>
              <AppText variant="small" tone="muted">
                {name(e.payerId)} paid · split {e.splitType === 'equal' ? `evenly, ${e.shares.length} ways` : 'custom'}
              </AppText>
              {myShare && e.payerId !== me ? (
                <StatusBadge
                  status={myShare.settled ? 'completed' : 'needsVote'}
                  label={myShare.settled ? `Your ${formatMoney(myShare.amount)} is paid` : `Your share: ${formatMoney(myShare.amount)}`}
                />
              ) : null}
            </Card>
          );
        })
      )}
      </ScreenScroll>
    </>
  );
}
