import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Chip } from '@/components/Chip';
import { SelectRow } from '@/components/SelectRow';
import { SheetScreen } from '@/components/SheetScreen';
import { Missing } from '@/components/trip/Missing';
import { AppText, Button, Card, TextField } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import { EXPENSE_CATEGORIES } from '@/domain/categories';
import type { ExpenseCategory } from '@/domain/types';
import { formatMoney, sharesMatchTotal, splitEqual } from '@/services/expenses';
import { parseMoney, validateAmount } from '@/services/validation';
import { useTheme } from '@/theme';

export default function AddExpense() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = useTrip(id);
  const { state, dispatch } = useStore();
  const { spacing } = useTheme();
  const memberIds = trip?.members.map((m) => m.userId) ?? [];

  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState<ExpenseCategory>('food');
  const [payerId, setPayerId] = useState(state.meId);
  const [mode, setMode] = useState<'equal' | 'custom'>('equal');
  const [splitWith, setSplitWith] = useState<Set<string>>(new Set(memberIds));
  const [custom, setCustom] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);

  if (!trip) return <Missing />;
  const total = parseMoney(amount);
  const titleError = title.trim().length === 0 ? 'What was it for?' : title.length > 80 ? 'Keep it under 80 characters.' : null;
  const amountError = validateAmount(amount);
  const customShares = memberIds
    .map((uid) => ({ userId: uid, amount: parseMoney(custom[uid] ?? '0') ?? NaN }))
    .filter((s) => s.amount > 0);
  const customSum = customShares.reduce((s, c) => s + (Number.isFinite(c.amount) ? c.amount : 0), 0);
  const splitError =
    mode === 'equal'
      ? splitWith.size === 0
        ? 'Pick at least one person.'
        : null
      : total !== null && !sharesMatchTotal(total, customShares)
        ? `Shares add up to ${formatMoney(customSum)}, but the total is ${formatMoney(total)}.`
        : null;

  const save = () => {
    setSubmitted(true);
    if (titleError || amountError || splitError || total === null) return;
    const shares = mode === 'equal' ? splitEqual(total, memberIds.filter((u) => splitWith.has(u))) : customShares.map((s) => ({ ...s, settled: false }));
    dispatch({ type: 'addExpense', tripId: trip.id, expense: { title: title.trim(), amount: total, payerId, category, splitType: mode, shares } });
    router.back();
  };

  const name = (uid: string) => (uid === state.meId ? 'You' : state.people[uid]?.name ?? 'Someone');
  const preview = mode === 'equal' && total && splitWith.size ? splitEqual(total, [...splitWith])[splitWith.size - 1].amount : null;

  return (
    <SheetScreen title="Add an expense" subtitle={trip.title} footer={<Button label="Save expense" size="lg" fullWidth onPress={save} />}>
      <Card>
        <TextField label="What was it?" placeholder="Pizza dinner" value={title} onChangeText={setTitle} errorText={submitted ? (titleError ?? undefined) : undefined} />
        <TextField label="Amount ($)" placeholder="0.00" value={amount} onChangeText={setAmount} keyboardType="decimal-pad" errorText={submitted ? (amountError ?? undefined) : undefined} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {(Object.keys(EXPENSE_CATEGORIES) as ExpenseCategory[]).map((c) => (
            <Chip key={c} emoji={EXPENSE_CATEGORIES[c].emoji} label={EXPENSE_CATEGORIES[c].label} selected={category === c} onPress={() => setCategory(c)} />
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="heading">Who paid?</AppText>
        {memberIds.map((uid) => (
          <SelectRow key={uid} label={name(uid)} leading={<Avatar person={state.people[uid]} size={36} />} selected={payerId === uid} onPress={() => setPayerId(uid)} />
        ))}
      </Card>

      <Card>
        <AppText variant="heading">Split</AppText>
        <View style={{ flexDirection: 'row', gap: spacing.sm }}>
          <Chip label="Evenly" selected={mode === 'equal'} onPress={() => setMode('equal')} />
          <Chip label="Custom amounts" selected={mode === 'custom'} onPress={() => setMode('custom')} />
        </View>
        {mode === 'equal'
          ? memberIds.map((uid) => (
              <SelectRow
                key={uid}
                mode="checkbox"
                label={name(uid)}
                detail={splitWith.has(uid) && preview !== null ? `about ${formatMoney(preview)}` : undefined}
                leading={<Avatar person={state.people[uid]} size={36} />}
                selected={splitWith.has(uid)}
                onPress={() => {
                  const next = new Set(splitWith);
                  if (next.has(uid)) next.delete(uid);
                  else next.add(uid);
                  setSplitWith(next);
                }}
              />
            ))
          : memberIds.map((uid) => (
              <TextField
                key={uid}
                label={`${name(uid)} ($)`}
                placeholder="0"
                keyboardType="decimal-pad"
                value={custom[uid] ?? ''}
                onChangeText={(t) => setCustom({ ...custom, [uid]: t })}
              />
            ))}
        {submitted && splitError ? (
          <AppText tone="danger" accessibilityRole="alert">
            ⚠️ {splitError}
          </AppText>
        ) : null}
      </Card>
    </SheetScreen>
  );
}
