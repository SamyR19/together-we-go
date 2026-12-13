import { router, useLocalSearchParams } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';

import { Chip } from '@/components/Chip';
import { SelectRow } from '@/components/SelectRow';
import { SheetScreen } from '@/components/SheetScreen';
import { Missing } from '@/components/trip/Missing';
import { AppText, Button, Card, StatusBadge } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import type { ItemStatus } from '@/domain/types';
import { rankOptions } from '@/services/decision';
import { wouldConflict } from '@/services/itinerary';
import { daysBetween, formatDay, formatTime, fromMs, toMs } from '@/services/time';
import { useTheme } from '@/theme';

const HOURS = [8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21];

/**
 * ADD TO PLAN: pick the day and start time. The end time comes from how
 * long the place takes. We warn you if it overlaps something.
 * With ?backupFor=<item>, you're picking a backup for that plan.
 */
export default function AddToPlan() {
  const { id, placeId: initialPlace, backupFor } = useLocalSearchParams<{ id: string; placeId?: string; backupFor?: string }>();
  const trip = useTrip(id);
  const { dispatch } = useStore();
  const { spacing } = useTheme();
  const original = trip?.itinerary.find((i) => i.id === backupFor);

  const days = useMemo(() => (trip ? daysBetween(trip.startDate, trip.endDate) : []), [trip]);
  const [placeId, setPlaceId] = useState(initialPlace ?? '');
  const [day, setDay] = useState(original ? original.start.slice(0, 10) : days[0]);
  const [hour, setHour] = useState(original ? new Date(original.start).getHours() : 12);
  const [status, setStatus] = useState<ItemStatus>(backupFor ? 'backup' : 'flexible');
  const [error, setError] = useState<string>();

  if (!trip) return <Missing />;
  const place = trip.places.find((p) => p.id === placeId);
  const start = `${day}T${String(hour).padStart(2, '0')}:00:00`;
  const end = place ? fromMs(toMs(start) + place.durationMin * 60000) : start;
  const clash = place && status !== 'backup' ? wouldConflict(trip.itinerary, { start, end }) : undefined;
  const clashName = clash ? trip.places.find((p) => p.id === clash.placeId)?.name : undefined;
  const choices = rankOptions(trip).fits.filter((o) => o.place.id !== original?.placeId);

  const add = () => {
    if (!place) return setError('Pick an idea first.');
    dispatch({ type: 'addToPlan', tripId: trip.id, placeId: place.id, start, end, status, backupForId: backupFor });
    router.back();
  };

  const originalName = original ? trip.places.find((p) => p.id === original.placeId)?.name : undefined;

  return (
    <SheetScreen
      title={backupFor ? 'Add a backup' : 'Add to plan'}
      subtitle={originalName ? `Plan B for ${originalName}` : place?.name}
      footer={<Button label={clash ? 'Add anyway' : backupFor ? 'Save backup' : 'Add to plan'} size="lg" fullWidth onPress={add} />}>
      {!initialPlace ? (
        <Card>
          <AppText variant="heading">Which idea?</AppText>
          {choices.map((o) => (
            <SelectRow
              key={o.place.id}
              label={o.place.name}
              detail={`Fit score ${o.score} · ${o.place.durationMin} min`}
              selected={placeId === o.place.id}
              onPress={() => {
                setPlaceId(o.place.id);
                setError(undefined);
              }}
            />
          ))}
          {error ? (
            <AppText tone="danger" accessibilityRole="alert">
              ⚠️ {error}
            </AppText>
          ) : null}
        </Card>
      ) : null}

      <Card>
        <AppText variant="heading">Day</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {days.map((d) => (
            <Chip key={d} label={formatDay(d)} selected={day === d} onPress={() => setDay(d)} />
          ))}
        </View>
        <AppText variant="heading">Start time</AppText>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          {HOURS.map((h) => (
            <Chip key={h} label={formatTime(`2000-01-01T${String(h).padStart(2, '0')}:00:00`)} selected={hour === h} onPress={() => setHour(h)} />
          ))}
        </View>
        {place ? (
          <AppText tone="muted">
            {formatDay(day)}, {formatTime(start)} to {formatTime(end)}
          </AppText>
        ) : null}
        {clash ? (
          <View style={{ gap: spacing.xs }} accessibilityLiveRegion="polite">
            <StatusBadge status="conflict" />
            <AppText variant="small">Overlaps with {clashName}. You can still add it, or pick another time.</AppText>
          </View>
        ) : null}
      </Card>

      {!backupFor ? (
        <Card>
          <AppText variant="heading">How sure is it?</AppText>
          <SelectRow label="Confirmed" detail="It's happening" selected={status === 'confirmed'} onPress={() => setStatus('confirmed')} />
          <SelectRow label="Flexible" detail="Can move if needed" selected={status === 'flexible'} onPress={() => setStatus('flexible')} />
        </Card>
      ) : null}
    </SheetScreen>
  );
}
