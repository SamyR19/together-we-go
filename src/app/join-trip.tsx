import { router } from 'expo-router';
import { useState } from 'react';

import { SheetScreen } from '@/components/SheetScreen';
import { AppText, Button, Card, TextField } from '@/components/ui';
import { useStore } from '@/data/store';
import { buildJoinableTrip } from '@/data/seed';
import { normalizeJoinCode, validateJoinCode } from '@/services/validation';

export default function JoinTrip() {
  const { state, dispatch, mode, joinWithCode } = useStore();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const join = async () => {
    const formatError = validateJoinCode(code);
    if (formatError) return setError(formatError);
    const normalized = normalizeJoinCode(code);
    const existing = state.trips.find((t) => t.joinCode === normalized);
    if (existing) {
      router.dismiss();
      router.push(`/trip/${existing.id}`);
      return;
    }
    if (mode === 'cloud') {
      // Account mode: the database checks the code and adds you to the trip.
      setBusy(true);
      const result = await joinWithCode(normalized);
      setBusy(false);
      if (!result.tripId) return setError(result.error);
      router.dismiss();
      router.push(`/trip/${result.tripId}`);
      return;
    }
    // Demo mode: the only joinable trip is the Seattle one.
    const candidate = buildJoinableTrip();
    if (candidate.joinCode !== normalized) return setError("That code didn't match any trip. Check it with your organizer.");
    dispatch({ type: 'joinTrip', code: normalized });
    router.dismiss();
    router.push(`/trip/${candidate.id}`);
  };

  return (
    <SheetScreen
      title="Join a trip"
      subtitle="Ask the organizer for the 6-character code"
      footer={<Button label="Join trip" size="lg" fullWidth loading={busy} onPress={join} />}>
      <Card>
        <TextField
          label="Join code"
          placeholder="ABC234"
          value={code}
          onChangeText={(t) => {
            setCode(t.toUpperCase());
            setError(undefined);
          }}
          errorText={error}
          autoCapitalize="characters"
          autoCorrect={false}
          maxLength={8}
          autoFocus
          onSubmitEditing={join}
        />
      </Card>
      {mode === 'demo' ? (
        <AppText variant="small" tone="muted">
          Demo tip: try the code SEAWKD to join a friend&apos;s Seattle trip.
        </AppText>
      ) : null}
    </SheetScreen>
  );
}
