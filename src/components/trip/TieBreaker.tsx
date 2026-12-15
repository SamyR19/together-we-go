import { Handshake } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useReducedMotion } from 'react-native-reanimated';

import { IconTile } from '@/components/IconTile';
import { AppText, Button, Card } from '@/components/ui';
import { useStore } from '@/data/store';
import { spinWheel, TIE_POINTS, wheelOptions, type ScoredOption } from '@/services/decision';
import { useTheme } from '@/theme';

/**
 * US-18: BREAK A TIE FAIRLY
 * Shows when the top ideas are within 5 points. Two fair ways out:
 * 1. Runoff: everyone picks one favorite. It counts as a Yes, the others
 *    become Maybe, so the ranking settles on its own.
 * 2. Spin the wheel: only ideas nobody said "Not for me" to. The result
 *    is posted in the trip chat so everyone sees it was random.
 */
export function TieBreaker({ tripId, contenders }: { tripId: string; contenders: ScoredOption[] }) {
  const { state, dispatch } = useStore();
  const { colors, spacing, radius } = useTheme();
  const reduceMotion = useReducedMotion();
  const trip = state.trips.find((t) => t.id === tripId);
  const wheel = wheelOptions(contenders);
  const [lit, setLit] = useState<string>();
  const [spinning, setSpinning] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  if (!trip) return null;
  const myPick = contenders.find((o) => trip.votes.some((v) => v.placeId === o.place.id && v.userId === state.meId && v.choice === 'yes'));

  const pick = (chosen: ScoredOption) => {
    for (const o of contenders) {
      const choice = o.place.id === chosen.place.id ? 'yes' : 'maybe';
      dispatch({ type: 'vote', tripId, placeId: o.place.id, choice });
    }
  };

  const announce = (winner: ScoredOption) => {
    setLit(winner.place.id);
    setSpinning(false);
    dispatch({ type: 'sendMessage', tripId, body: `Tie-breaker: the wheel picked ${winner.place.name}.`, linkedPlaceId: winner.place.id });
  };

  const spin = () => {
    const winner = spinWheel(wheel);
    if (!winner) return;
    if (reduceMotion) return announce(winner);
    // Light up each idea in turn, slowing down, then stop on the winner.
    setSpinning(true);
    const steps = wheel.length * 3 + wheel.indexOf(winner);
    let t = 0;
    for (let i = 0; i <= steps; i++) {
      t += 60 + i * 12;
      const option = wheel[i % wheel.length];
      timers.current.push(setTimeout(() => (i === steps ? announce(option) : setLit(option.place.id)), t));
    }
  };

  return (
    <Card style={{ gap: spacing.md }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <IconTile sf="equal.circle.fill" lucide={Handshake} color="#8E4FD6" size={28} />
        <AppText variant="bodyStrong" accessibilityRole="header">
          Too close to call
        </AppText>
      </View>
      <AppText variant="small" tone="muted">
        The top ideas are within {TIE_POINTS} points. Pick your favorite (it counts as a Yes, the others become Maybe), or spin the wheel.
      </AppText>

      <View style={{ gap: spacing.sm }} accessibilityRole="radiogroup">
        {contenders.map((o) => {
          const on = lit === o.place.id;
          const mine = myPick?.place.id === o.place.id;
          return (
            <Button
              key={o.place.id}
              label={mine ? `${o.place.name} (your pick)` : o.place.name}
              variant={on || mine ? 'primary' : 'secondary'}
              fullWidth
              disabled={spinning}
              accessibilityHint="Makes this your one favorite"
              onPress={() => pick(o)}
            />
          );
        })}
      </View>

      {wheel.length >= 2 ? (
        <Button label={spinning ? 'Spinning…' : 'Spin the wheel'} variant="secondary" fullWidth disabled={spinning} onPress={spin} />
      ) : (
        <View style={{ backgroundColor: colors.surfaceMuted, borderRadius: radius.md, padding: spacing.md }}>
          <AppText variant="small" tone="muted">
            The wheel needs 2 ideas that nobody said &quot;Not for me&quot; to.
          </AppText>
        </View>
      )}
    </Card>
  );
}
