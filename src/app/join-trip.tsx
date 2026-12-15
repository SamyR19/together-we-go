import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { SheetScreen } from '@/components/SheetScreen';
import { Button, Card, TextField } from '@/components/ui';
import { useStore } from '@/data/store';
import { normalizeJoinCode, validateJoinCode } from '@/services/validation';

export default function JoinTrip() {
  const { state, joinWithCode } = useStore();
  // An invite link opens this screen with ?code=ABC123 filled in.
  const params = useLocalSearchParams<{ code?: string }>();
  const [code, setCode] = useState(params.code ? normalizeJoinCode(params.code) : '');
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
    // The database checks the code and adds you to the trip.
    setBusy(true);
    const result = await joinWithCode(normalized);
    setBusy(false);
    if (!result.tripId) return setError(result.error);
    router.dismiss();
    router.push(`/trip/${result.tripId}`);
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
    </SheetScreen>
  );
}
