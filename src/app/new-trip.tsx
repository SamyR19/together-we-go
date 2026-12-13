import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Chip } from '@/components/Chip';
import { SheetScreen } from '@/components/SheetScreen';
import { AppText, Button, Card, TextField } from '@/components/ui';
import { newId } from '@/data/ids';
import { useStore } from '@/data/store';
import { COVER_EMOJIS } from '@/domain/categories';
import { validateDates, validateTripTitle } from '@/services/validation';
import { useTheme } from '@/theme';

function isoDatePlus(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export default function NewTrip() {
  const { dispatch } = useStore();
  const { spacing } = useTheme();
  const [title, setTitle] = useState('');
  const [destination, setDestination] = useState('');
  const [startDate, setStartDate] = useState(isoDatePlus(30));
  const [endDate, setEndDate] = useState(isoDatePlus(32));
  const [emoji, setEmoji] = useState(COVER_EMOJIS[0]);
  const [submitted, setSubmitted] = useState(false);

  const titleError = validateTripTitle(title);
  const destError = destination.trim().length === 0 ? 'Where are you going?' : destination.length > 120 ? 'Keep it under 120 characters.' : null;
  const dateErrors = validateDates(startDate, endDate);
  const valid = !titleError && !destError && !dateErrors.start && !dateErrors.end;

  const create = () => {
    setSubmitted(true);
    if (!valid) return;
    const id = newId('t');
    dispatch({ type: 'createTrip', id, trip: { title: title.trim(), destination: destination.trim(), startDate, endDate, coverEmoji: emoji } });
    router.dismiss();
    router.push(`/trip/${id}`);
  };

  return (
    <SheetScreen
      title="New trip"
      subtitle="You'll be the organizer"
      footer={<Button label="Create trip" size="lg" fullWidth onPress={create} />}>
      <Card>
        <TextField
          label="Trip name"
          placeholder="Spring break road trip"
          value={title}
          onChangeText={setTitle}
          errorText={submitted ? (titleError ?? undefined) : undefined}
          helperText="Up to 80 characters"
          maxLength={90}
        />
        <TextField
          label="Where?"
          placeholder="Chicago, IL"
          value={destination}
          onChangeText={setDestination}
          errorText={submitted ? (destError ?? undefined) : undefined}
        />
      </Card>
      <Card>
        <AppText variant="label">When?</AppText>
        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <TextField
              label="Start date"
              placeholder="YYYY-MM-DD"
              value={startDate}
              onChangeText={setStartDate}
              errorText={submitted ? dateErrors.start : undefined}
              keyboardType="numbers-and-punctuation"
              maxLength={10}
            />
          </View>
          <View style={{ flex: 1 }}>
            <TextField
              label="End date"
              placeholder="YYYY-MM-DD"
              value={endDate}
              onChangeText={setEndDate}
              errorText={submitted ? dateErrors.end : undefined}
              keyboardType="numbers-and-punctuation"
              maxLength={10}
            />
          </View>
        </View>
      </Card>
      <Card>
        <AppText variant="label">Cover</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {COVER_EMOJIS.map((e) => (
            <Chip key={e} label={e} selected={emoji === e} onPress={() => setEmoji(e)} />
          ))}
        </View>
      </Card>
    </SheetScreen>
  );
}
