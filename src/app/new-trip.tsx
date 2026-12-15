import { router, useLocalSearchParams } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useRef, useState } from 'react';
import { Pressable, View } from 'react-native';

import { DateField } from '@/components/date/DateField';
import { TripCover } from '@/components/IconTile';
import { SheetScreen } from '@/components/SheetScreen';
import { AppText, Button, Card, TextField } from '@/components/ui';
import { newId } from '@/data/ids';
import { useStore } from '@/data/store';
import { COVER_IDS, TRIP_COVERS, type CoverId } from '@/domain/categories';
import { validateDates, validateTripTitle } from '@/services/validation';
import { useTheme } from '@/theme';

function isoDatePlus(days: number) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

/**
 * NEW TRIP. Also used to EDIT a trip (?edit=<id>, organizers only) and to
 * DUPLICATE one (?copy=<id>: same place and cover, new dates, a fresh group).
 */
export default function NewTrip() {
  const { edit, copy } = useLocalSearchParams<{ edit?: string; copy?: string }>();
  const { state, dispatch } = useStore();
  const { spacing, colors } = useTheme();
  const editing = edit ? state.trips.find((t) => t.id === edit) : undefined;
  const source = editing ?? (copy ? state.trips.find((t) => t.id === copy) : undefined);
  const startCover = (COVER_IDS as readonly string[]).includes(source?.cover ?? '') ? (source?.cover as CoverId) : 'city';
  const [title, setTitle] = useState(editing ? editing.title : source ? `${source.title} (copy)`.slice(0, 80) : '');
  const [destination, setDestination] = useState(source?.destination ?? '');
  const [startDate, setStartDate] = useState(editing?.startDate || isoDatePlus(30));
  const [endDate, setEndDate] = useState(editing?.endDate || isoDatePlus(32));
  const [cover, setCover] = useState<CoverId>(startCover);
  const [submitted, setSubmitted] = useState(false);

  const titleError = validateTripTitle(title);
  const destError = destination.trim().length === 0 ? 'Where are you going?' : destination.length > 120 ? 'Keep it under 120 characters.' : null;
  const dateErrors = validateDates(startDate, endDate);
  const valid = !titleError && !destError && !dateErrors.start && !dateErrors.end;

  const sent = useRef(false);
  const create = () => {
    setSubmitted(true);
    if (!valid || sent.current) return; // a fast second tap must not save twice
    sent.current = true;
    const details = { title: title.trim(), destination: destination.trim(), startDate, endDate, cover };
    if (editing) {
      dispatch({ type: 'updateTrip', tripId: editing.id, trip: details });
      router.dismiss();
      return;
    }
    const id = newId('t');
    dispatch({ type: 'createTrip', id, trip: details });
    router.dismiss();
    router.push(`/trip/${id}`);
  };

  return (
    <SheetScreen
      title={editing ? 'Edit trip' : copy ? 'Duplicate trip' : 'New trip'}
      subtitle={editing ? 'Everyone in the trip sees the changes' : copy ? 'Same place and cover. Pick new dates, then invite friends.' : "You'll be the organizer"}
      footer={<Button label={editing ? 'Save changes' : 'Create trip'} size="lg" fullWidth onPress={create} />}>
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
        <DateField label="Start" value={startDate} onChange={setStartDate} errorText={submitted ? dateErrors.start : undefined} />
        <DateField label="End" value={endDate} min={startDate} onChange={setEndDate} errorText={submitted ? dateErrors.end : undefined} />
      </Card>
      <Card>
        <AppText variant="label">Cover</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }} accessibilityRole="radiogroup" accessibilityLabel="Trip cover">
          {COVER_IDS.map((id) => {
            const on = cover === id;
            return (
              <Pressable
                key={id}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={TRIP_COVERS[id].label}
                onPress={() => {
                  void Haptics.selectionAsync();
                  setCover(id);
                }}
                style={{ padding: 3, borderRadius: 20, borderCurve: 'continuous', borderWidth: 3, borderColor: on ? colors.primary : 'transparent' }}>
                <TripCover cover={id} size={56} />
              </Pressable>
            );
          })}
        </View>
      </Card>
    </SheetScreen>
  );
}
