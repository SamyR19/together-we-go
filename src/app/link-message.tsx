import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';

import { SelectRow } from '@/components/SelectRow';
import { SheetScreen } from '@/components/SheetScreen';
import { Missing } from '@/components/trip/Missing';
import { AppText, Button, Card } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import { formatDay, formatTime } from '@/services/time';

type Pick = { kind: 'place' | 'item'; id: string } | null;

/**
 * LINK A MESSAGE (US-30): tie a chat message to one idea or one plan
 * item, so the reason for a choice is easy to find later.
 */
export default function LinkMessage() {
  const { id, messageId } = useLocalSearchParams<{ id: string; messageId: string }>();
  const trip = useTrip(id);
  const { dispatch } = useStore();
  const message = trip?.messages.find((m) => m.id === messageId);
  const [pick, setPick] = useState<Pick>(
    message?.linkedItemId ? { kind: 'item', id: message.linkedItemId } : message?.linkedPlaceId ? { kind: 'place', id: message.linkedPlaceId } : null,
  );
  if (!trip || !message) return <Missing />;

  const items = trip.itinerary.filter((i) => i.status !== 'backup').sort((a, b) => a.start.localeCompare(b.start));
  const placeName = (placeId: string) => trip.places.find((p) => p.id === placeId)?.name ?? 'Removed idea';
  const is = (kind: 'place' | 'item', itemId: string) => pick?.kind === kind && pick.id === itemId;

  const save = () => {
    dispatch({
      type: 'linkMessage',
      tripId: trip.id,
      messageId: message.id,
      placeId: pick?.kind === 'place' ? pick.id : undefined,
      itemId: pick?.kind === 'item' ? pick.id : undefined,
    });
    router.back();
  };

  return (
    <SheetScreen
      title="Link to…"
      subtitle={`"${message.body.length > 60 ? `${message.body.slice(0, 60)}…` : message.body}"`}
      footer={<Button label={pick ? 'Save link' : 'Remove link'} size="lg" fullWidth onPress={save} />}>
      {items.length > 0 ? (
        <Card>
          <AppText variant="heading">Plan</AppText>
          {items.map((i) => (
            <SelectRow
              key={i.id}
              label={placeName(i.placeId)}
              detail={`${formatDay(i.start.slice(0, 10))}, ${formatTime(i.start)}`}
              selected={is('item', i.id)}
              onPress={() => setPick(is('item', i.id) ? null : { kind: 'item', id: i.id })}
            />
          ))}
        </Card>
      ) : null}
      <Card>
        <AppText variant="heading">Ideas</AppText>
        {trip.places.length === 0 ? (
          <AppText variant="small" tone="muted">
            No ideas yet. Add one from the trip page first.
          </AppText>
        ) : (
          trip.places.map((p) => (
            <SelectRow
              key={p.id}
              label={p.name}
              selected={is('place', p.id)}
              onPress={() => setPick(is('place', p.id) ? null : { kind: 'place', id: p.id })}
            />
          ))
        )}
      </Card>
      <SelectRow label="No link" selected={!pick} onPress={() => setPick(null)} />
    </SheetScreen>
  );
}
