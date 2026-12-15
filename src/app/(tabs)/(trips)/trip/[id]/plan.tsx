import { router, useLocalSearchParams } from 'expo-router';
import { CalendarDays, CalendarPlus, CloudRain, Plus, Share2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { HeaderActions } from '@/components/HeaderActions';
import { ScreenScroll } from '@/components/ScreenScroll';
import { SectionHeader } from '@/components/SectionHeader';
import { addToCalendar } from '@/components/trip/addToCalendar';
import { DayWeatherRow } from '@/components/trip/DayWeatherRow';
import { LinkedTalk } from '@/components/trip/LinkedTalk';
import { Missing } from '@/components/trip/Missing';
import { IconTile } from '@/components/IconTile';
import { AppText, Button, Card, StatusBadge } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import { useTripForecast } from '@/hooks/useTripForecast';
import { PLACE_CATEGORIES } from '@/domain/categories';
import type { ItineraryItem } from '@/domain/types';
import { findConflicts, groupByDay, moveConflict } from '@/services/itinerary';
import { itemCalendarDraft, tripCalendarDraft } from '@/services/planExport';
import { daysBetween, formatDay, formatTime } from '@/services/time';
import { useTheme } from '@/theme';

/** FLEX ITINERARY: the plan, day by day, with backups ready to swap in. */
export default function Plan() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = useTrip(id);
  const { spacing, colors } = useTheme();
  const forecast = useTripForecast(trip);
  if (!trip) return <Missing />;

  const main = trip.itinerary.filter((i) => i.status !== 'backup');
  const conflicts = findConflicts(trip.itinerary);
  const conflictIds = new Set(conflicts.flat().map((i) => i.id));
  const days = groupByDay(main);

  return (
    <>
      <HeaderActions
        actions={[
          { sf: 'square.and.arrow.up', fallback: Share2, label: 'Share the plan', onPress: () => router.push({ pathname: '/share-plan', params: { id: trip.id } }) },
          { sf: 'calendar.badge.plus', fallback: CalendarPlus, label: 'Add trip to calendar', onPress: () => void addToCalendar(tripCalendarDraft(trip)) },
          { sf: 'plus', fallback: Plus, label: 'Add from ideas', onPress: () => router.push(`/trip/${trip.id}/ideas`) },
        ]}
      />
      <ScreenScroll>
      <AppText tone="muted">Tap a plan to change it. Plans with a backup can be swapped in one tap, like when it rains. Weather shows up for days in the next two weeks.</AppText>
      {conflicts.length > 0 ? (
        <Card style={{ backgroundColor: colors.status.conflict.bg, borderColor: colors.status.conflict.bg }}>
          <StatusBadge status="conflict" label={`${conflicts.length} time conflict${conflicts.length > 1 ? 's' : ''}`} />
          <AppText variant="small">
            Some plans happen at the same time. Move one, make it a backup, or remove it.
          </AppText>
        </Card>
      ) : null}

      {main.length === 0 ? (
        <EmptyState
          icon={{ sf: 'calendar', lucide: CalendarDays, color: '#3E63DD' }}
          title="No plans yet"
          body="Add the top-ranked ideas. Give risky plans a backup."
          action={<Button label="See ranked ideas" fullWidth onPress={() => router.push(`/trip/${trip.id}/ideas`)} />}
        />
      ) : null}

      {days.map(({ day, items }) => (
        <View key={day} style={{ gap: spacing.md }}>
          <SectionHeader title={formatDay(day)} detail={`${items.length} plan${items.length > 1 ? 's' : ''}`} />
          {forecast[day] ? (
            <DayWeatherRow
              weather={forecast[day]}
              backupsReady={items.filter((i) => trip.itinerary.some((b) => b.status === 'backup' && b.backupForId === i.id)).length}
              outdoorWithoutBackup={
                items.filter(
                  (i) =>
                    trip.places.find((p) => p.id === i.placeId)?.category === 'outdoors' &&
                    !trip.itinerary.some((b) => b.status === 'backup' && b.backupForId === i.id),
                ).length
              }
            />
          ) : null}
          {items.map((item) => (
            <ItemCard key={item.id} tripId={trip.id} item={item} conflict={conflictIds.has(item.id)} />
          ))}
        </View>
      ))}

      </ScreenScroll>
    </>
  );
}

function ItemCard({ tripId, item, conflict }: { tripId: string; item: ItineraryItem; conflict: boolean }) {
  const trip = useTrip(tripId)!;
  const { dispatch } = useStore();
  const { colors, spacing, radius } = useTheme();
  const place = trip.places.find((p) => p.id === item.placeId);
  const backup = trip.itinerary.find((i) => i.status === 'backup' && i.backupForId === item.id);
  const backupPlace = backup ? trip.places.find((p) => p.id === backup.placeId) : undefined;
  const name = place?.name ?? 'Removed idea';
  const [open, setOpen] = useState(false);
  const [moving, setMoving] = useState(false);
  const statusWord = { confirmed: 'Confirmed', flexible: 'Flexible', backup: 'Backup', completed: 'Done' }[item.status];

  // US-23: move to another day, same times. Warn first if it clashes with that day's plan.
  const move = (day: string) => {
    const go = () => {
      dispatch({ type: 'moveItem', tripId, itemId: item.id, day });
      setMoving(false);
      setOpen(false);
    };
    const clash = moveConflict(trip.itinerary, item.id, day);
    if (!clash) return go();
    const clashName = trip.places.find((p) => p.id === clash.placeId)?.name ?? 'another plan';
    Alert.alert('Time conflict', `On ${formatDay(day)}, this overlaps ${clashName} (${formatTime(clash.start)} to ${formatTime(clash.end)}). Move anyway?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Move anyway', onPress: go },
    ]);
  };

  return (
    <Card>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${name}, ${formatTime(item.start)} to ${formatTime(item.end)}, ${statusWord}${conflict ? ', time conflict' : ''}`}
        accessibilityHint={open ? 'Hides options' : 'Shows options'}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        style={{ flexDirection: 'row', gap: spacing.md }}>
        <View style={{ width: 72 }}>
          <AppText variant="label">{formatTime(item.start)}</AppText>
          <AppText variant="caption" tone="muted">
            to {formatTime(item.end)}
          </AppText>
        </View>
        <View style={{ flex: 1, gap: spacing.xs }}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
            {place ? <IconTile {...PLACE_CATEGORIES[place.category]} size={26} /> : null}
            <AppText variant="bodyStrong" style={{ flex: 1 }}>
              {name}
            </AppText>
          </View>
          <View style={{ flexDirection: 'row', gap: spacing.xs, flexWrap: 'wrap' }}>
            <StatusBadge status={item.status} />
            {conflict ? <StatusBadge status="conflict" /> : null}
          </View>
          {item.notes ? (
            <AppText variant="small" tone="muted">
              {item.notes}
            </AppText>
          ) : null}
        </View>
      </Pressable>

      <LinkedTalk tripId={tripId} kind="item" id={item.id} />

      {backup ? (
        <View style={{ borderRadius: radius.md, borderWidth: 1, borderStyle: 'dashed', borderColor: colors.borderStrong, padding: spacing.md, gap: spacing.sm }}>
          <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center' }}>
            <StatusBadge status="backup" />
            <AppText variant="small" style={{ flex: 1 }}>
              {backupPlace?.name}, {formatTime(backup.start)} to {formatTime(backup.end)}
            </AppText>
          </View>
          <Button
            label="Swap in backup"
            variant="secondary"
            fullWidth
            icon={<CloudRain size={18} color={colors.text} />}
            accessibilityHint={`Replaces ${name} with ${backupPlace?.name}. Everyone gets an update.`}
            onPress={() => dispatch({ type: 'swapBackup', tripId, backupId: backup.id })}
          />
        </View>
      ) : null}

      {open ? (
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, borderTopWidth: 1, borderTopColor: colors.border, paddingTop: spacing.sm }}>
        {item.status !== 'confirmed' && item.status !== 'completed' ? (
          <Button label="Confirm" variant="ghost" onPress={() => dispatch({ type: 'setItemStatus', tripId, itemId: item.id, status: 'confirmed' })} />
        ) : null}
        {item.status === 'confirmed' ? (
          <Button label="Make flexible" variant="ghost" onPress={() => dispatch({ type: 'setItemStatus', tripId, itemId: item.id, status: 'flexible' })} />
        ) : null}
        {item.status !== 'completed' ? (
          <Button label="Mark done" variant="ghost" onPress={() => dispatch({ type: 'setItemStatus', tripId, itemId: item.id, status: 'completed' })} />
        ) : null}
        {!backup && place ? (
          <Button
            label="Add backup"
            variant="ghost"
            onPress={() => router.push({ pathname: '/add-to-plan', params: { id: tripId, backupFor: item.id } })}
          />
        ) : null}
        {item.status !== 'completed' ? <Button label="Move to another day" variant="ghost" onPress={() => setMoving(!moving)} /> : null}
        <Button label="Add to Calendar" variant="ghost" onPress={() => void addToCalendar(itemCalendarDraft(trip, item.id))} />
        <Button label="Remove" variant="ghost" onPress={() => dispatch({ type: 'removeItem', tripId, itemId: item.id })} />
      </View>
      ) : null}

      {open && moving ? (
        <View style={{ gap: spacing.sm, paddingTop: spacing.sm }}>
          <AppText variant="label">Move to</AppText>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
            {daysBetween(trip.startDate, trip.endDate)
              .filter((d) => d !== item.start.slice(0, 10))
              .map((d) => (
                <Chip key={d} label={formatDay(d)} selected={false} onPress={() => move(d)} />
              ))}
          </View>
        </View>
      ) : null}
    </Card>
  );
}
