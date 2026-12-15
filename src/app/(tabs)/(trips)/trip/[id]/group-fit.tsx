import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Chip } from '@/components/Chip';
import { SelectRow } from '@/components/SelectRow';
import { GroupSnapshot } from '@/components/trip/GroupSnapshot';
import { Missing } from '@/components/trip/Missing';
import { ScreenScroll } from '@/components/ScreenScroll';
import { InlineError } from '@/components/InlineError';
import { AppText, Button, Card, TextField } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import { HARD_NO_OPTIONS, PLACE_CATEGORIES } from '@/domain/categories';
import type { Pace, PlaceCategory, TimeWindow } from '@/domain/types';
import { buildSnapshot } from '@/services/groupFit';
import { daysBetween, formatDay } from '@/services/time';
import { parseMoney, validateBudget } from '@/services/validation';
import { useTheme } from '@/theme';

const BLOCKS = [
  { key: 'morning', label: 'Morning', range: ['09:00', '12:00'] },
  { key: 'afternoon', label: 'Afternoon', range: ['12:00', '17:00'] },
  { key: 'evening', label: 'Evening', range: ['17:00', '23:00'] },
] as const;

/** Turn picked blocks ("Sat afternoon", "Sat evening") into time windows, joining ones that touch. */
function blocksToWindows(picked: Set<string>, days: string[]): TimeWindow[] {
  const out: TimeWindow[] = [];
  for (const day of days) {
    for (const b of BLOCKS) {
      if (!picked.has(`${day}|${b.key}`)) continue;
      const start = `${day}T${b.range[0]}:00`;
      const end = `${day}T${b.range[1]}:00`;
      const last = out[out.length - 1];
      if (last && last.end === start) last.end = end;
      else out.push({ start, end });
    }
  }
  return out;
}

function windowsToBlocks(windows: TimeWindow[], days: string[]): Set<string> {
  const set = new Set<string>();
  for (const day of days)
    for (const b of BLOCKS) {
      const s = `${day}T${b.range[0]}:00`;
      const e = `${day}T${b.range[1]}:00`;
      if (windows.some((w) => w.start <= s && w.end >= e)) set.add(`${day}|${b.key}`);
    }
  return set;
}

export default function GroupFitScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = useTrip(id);
  if (!trip) return <Missing />;
  return <GroupFitForm tripId={trip.id} />;
}

function GroupFitForm({ tripId }: { tripId: string }) {
  const trip = useTrip(tripId)!;
  const { state, dispatch } = useStore();
  const { spacing } = useTheme();
  const days = useMemo(() => daysBetween(trip.startDate, trip.endDate), [trip.startDate, trip.endDate]);
  const mine = trip.preferences.find((p) => p.userId === state.meId);
  const [editing, setEditing] = useState(!mine);

  const [budgetMin, setBudgetMin] = useState(String(mine?.budgetMin ?? 50));
  const [budgetMax, setBudgetMax] = useState(String(mine?.budgetMax ?? 120));
  const [pace, setPace] = useState<Pace>(mine?.pace ?? 'balanced');
  const [interests, setInterests] = useState<Set<PlaceCategory>>(new Set(mine?.interests ?? []));
  const [hardNos, setHardNos] = useState<Set<string>>(new Set(mine?.hardNos ?? []));
  const [blocks, setBlocks] = useState<Set<string>>(mine ? windowsToBlocks(mine.availability, days) : new Set());
  const [error, setError] = useState<string>();

  const toggle = <T,>(set: Set<T>, value: T, setter: (s: Set<T>) => void) => {
    const next = new Set(set);
    if (next.has(value)) next.delete(value);
    else next.add(value);
    setter(next);
  };

  const save = () => {
    const min = parseMoney(budgetMin);
    const max = parseMoney(budgetMax);
    if (min === null || max === null) return setError('Enter your budget as numbers, like 50 and 120.');
    const budgetError = validateBudget(min, max);
    if (budgetError) return setError(budgetError);
    if (blocks.size === 0) return setError('Pick at least one time you are free.');
    if (interests.size === 0) return setError('Pick at least one thing you like doing.');
    dispatch({
      type: 'savePreferences',
      tripId,
      prefs: { budgetMin: min, budgetMax: max, pace, interests: [...interests], hardNos: [...hardNos], availability: blocksToWindows(blocks, days) },
    });
    setError(undefined);
    setEditing(false);
  };

  if (!editing) {
    return (
      <ScreenScroll>
        <GroupSnapshot snap={buildSnapshot(trip)} />
        <Button label="See ranked ideas" size="lg" fullWidth onPress={() => router.push(`/trip/${tripId}/ideas`)} />
        <Button label="Edit my answers" variant="secondary" fullWidth onPress={() => setEditing(true)} />
      </ScreenScroll>
    );
  }

  return (
    <ScreenScroll>
      <AppText tone="muted">
        Answer for yourself. Only you can see your budget, pace, likes, and &quot;no&quot; list; the group sees a combined summary. Your free times are shared with the trip so the app can find times that work for everyone.
      </AppText>

      <Card>
        <AppText variant="heading">1. When are you free?</AppText>
        {days.map((day) => (
          <View key={day} style={{ gap: spacing.xs }}>
            <AppText variant="label">{formatDay(day)}</AppText>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
              {BLOCKS.map((b) => (
                <Chip
                  key={b.key}
                  label={b.label}
                  selected={blocks.has(`${day}|${b.key}`)}
                  onPress={() => toggle(blocks, `${day}|${b.key}`, setBlocks)}
                />
              ))}
            </View>
          </View>
        ))}
      </Card>

      <Card>
        <AppText variant="heading">2. Daily budget per person</AppText>
        <AppText variant="small" tone="muted">
          For food and activities, not counting where you sleep.
        </AppText>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <TextField label="At least ($)" value={budgetMin} onChangeText={setBudgetMin} keyboardType="decimal-pad" maxLength={7} />
          </View>
          <View style={{ flex: 1 }}>
            <TextField label="At most ($)" value={budgetMax} onChangeText={setBudgetMax} keyboardType="decimal-pad" maxLength={7} />
          </View>
        </View>
      </Card>

      <Card>
        <AppText variant="heading">3. Pace</AppText>
        <SelectRow label="Relaxed" detail="A few things a day, lots of downtime" selected={pace === 'relaxed'} onPress={() => setPace('relaxed')} />
        <SelectRow label="Balanced" detail="A good mix" selected={pace === 'balanced'} onPress={() => setPace('balanced')} />
        <SelectRow label="Busy" detail="See as much as possible" selected={pace === 'busy'} onPress={() => setPace('busy')} />
      </Card>

      <Card>
        <AppText variant="heading">4. What do you like?</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {(Object.keys(PLACE_CATEGORIES) as PlaceCategory[]).map((c) => (
            <Chip
              key={c}
              label={PLACE_CATEGORIES[c].label}
              icon={PLACE_CATEGORIES[c]}
              selected={interests.has(c)}
              onPress={() => toggle(interests, c, setInterests)}
            />
          ))}
        </View>
      </Card>

      <Card>
        <AppText variant="heading">5. Hard no&apos;s (private)</AppText>
        <AppText variant="small" tone="muted">
          Ideas with these get moved to &quot;Doesn&apos;t fit.&quot; Nobody sees that it was you.
        </AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {HARD_NO_OPTIONS.map((h) => (
            <Chip key={h} label={h} selected={hardNos.has(h)} onPress={() => toggle(hardNos, h, setHardNos)} />
          ))}
        </View>
      </Card>

      {error ? (
        <InlineError>{error}</InlineError>
      ) : null}
      <Button label="Save my answers" size="lg" fullWidth onPress={save} />
    </ScreenScroll>
  );
}
