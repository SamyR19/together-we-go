import { router } from 'expo-router';
import { CalendarDays, ChevronRight, Luggage, Plus } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Pressable, useWindowDimensions, View } from 'react-native';

import { Glass } from '@/components/glass/Glass';
import { Icon } from '@/components/Icon';
import { IconTile, TripCover } from '@/components/IconTile';
import { ScreenScroll } from '@/components/ScreenScroll';
import { PillAction, TipCard } from '@/components/TipCard';
import { AppText, StatusBadge } from '@/components/ui';
import { useStore } from '@/data/store';
import { PLACE_CATEGORIES } from '@/domain/categories';
import { useArchivedTrips } from '@/hooks/useArchivedTrips';
import { buildAgenda, nextUp, startsIn, type AgendaItem } from '@/services/agenda';
import { formatTime } from '@/services/time';
import { useTheme } from '@/theme';

/**
 * PLANS: every plan item from all your trips, day by day, today first.
 * At the top, the very next thing coming up. Tap anything to open that
 * trip's plan (where you can add it to your calendar, share it, and see
 * the weather).
 */
export default function PlansTab() {
  const { state } = useStore();
  const { spacing } = useTheme();
  const hidden = useArchivedTrips();
  const now = useNow();
  const days = buildAgenda(state.trips, { now, hide: hidden });
  const next = nextUp(days, now);
  const trips = state.trips.filter((t) => !hidden.has(t.id));
  const many = new Set(days.flatMap((d) => d.items.map((a) => a.trip.id))).size > 1;

  if (days.length === 0) {
    return (
      <ScreenScroll>
        <TipCard
          icon={{ sf: 'calendar', lucide: CalendarDays, color: '#1D64D8' }}
          title="Nothing planned yet"
          body={
            trips.length > 0
              ? "When your group adds ideas to a trip's plan, every day shows up here, from all your trips at once."
              : 'Start a trip or join a friend’s. Its plan shows up here, day by day.'
          }
          actions={
            trips.length > 0 ? (
              <PillAction label={`Open ${trips[0].title}`} sf="suitcase.fill" fallback={Luggage} onPress={() => router.navigate(`/trip/${trips[0].id}/plan`)} />
            ) : (
              <PillAction label="New trip" sf="plus" fallback={Plus} onPress={() => router.push('/new-trip')} />
            )
          }
        />
      </ScreenScroll>
    );
  }

  return (
    <ScreenScroll>
      {next ? <NextUpCard entry={next} now={now} /> : null}
      {days.map((d) => (
        <View key={d.day} style={{ gap: spacing.sm }}>
          <AppText variant="label" tone="muted" accessibilityRole="header" style={{ paddingHorizontal: spacing.lg, textTransform: 'uppercase', fontSize: 13, letterSpacing: 0.4 }}>
            {d.label}
          </AppText>
          <DayBox items={d.items} showTrip={many} />
        </View>
      ))}
    </ScreenScroll>
  );
}

/** Ticks once a minute, so "In 20 min" stays true. */
function useNow() {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60_000);
    return () => clearInterval(t);
  }, []);
  return now;
}

const open = (a: AgendaItem) => router.navigate(`/trip/${a.trip.id}/plan`);

/** The next thing, big, on glass. */
function NextUpCard({ entry, now }: { entry: AgendaItem; now: Date }) {
  const { colors, spacing, radius } = useTheme();
  const cat = entry.place ? PLACE_CATEGORIES[entry.place.category] : undefined;
  const when = startsIn(entry.item, now);
  const name = entry.place?.name ?? 'Plan item';
  return (
    <Glass interactive style={{ borderRadius: radius.xl }}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Next up: ${name}, ${when}, ${formatTime(entry.item.start)} to ${formatTime(entry.item.end)}, ${entry.trip.title}`}
        accessibilityHint="Opens the trip's plan"
        onPress={() => open(entry)}
        style={({ pressed }) => ({ padding: spacing.lg, gap: spacing.md, opacity: pressed ? 0.8 : 1 })}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          <AppText variant="label" style={{ color: colors.primary, textTransform: 'uppercase', letterSpacing: 0.6, fontSize: 13 }}>
            Next up
          </AppText>
          <AppText variant="label" tone="muted" style={{ fontSize: 13 }}>
            · {when}
          </AppText>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
          {cat ? <IconTile sf={cat.sf} lucide={cat.lucide} color={cat.color} size={56} /> : <TripCover cover={entry.trip.cover} size={56} />}
          <View style={{ flex: 1, gap: 2 }}>
            <AppText variant="heading" numberOfLines={2}>
              {name}
            </AppText>
            <AppText variant="small" tone="muted" numberOfLines={3}>
              {formatTime(entry.item.start)} to {formatTime(entry.item.end)} · {entry.trip.title}
            </AppText>
          </View>
        </View>
      </Pressable>
    </Glass>
  );
}

/** One day's items in a white rounded box, like an iPhone list. */
function DayBox({ items, showTrip }: { items: AgendaItem[]; showTrip: boolean }) {
  const { colors, radius } = useTheme();
  return (
    <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl - 4, borderCurve: 'continuous', overflow: 'hidden' }}>
      {items.map((a, i) => (
        <View key={`${a.trip.id}:${a.item.id}`}>
          {i > 0 ? <View style={{ height: 1, backgroundColor: colors.border, marginLeft: 106 }} /> : null}
          <AgendaRow entry={a} showTrip={showTrip} />
        </View>
      ))}
    </View>
  );
}

function AgendaRow({ entry, showTrip }: { entry: AgendaItem; showTrip: boolean }) {
  const { colors, spacing } = useTheme();
  // With very large text, the time goes on its own line so the name has room.
  const big = useWindowDimensions().fontScale >= 1.6;
  const { item, trip, place } = entry;
  const cat = place ? PLACE_CATEGORIES[place.category] : undefined;
  const backup = item.status === 'backup';
  const name = place?.name ?? 'Plan item';
  const details = (
    <View style={{ flex: 1, gap: 4 }}>
      <AppText variant="bodyStrong" numberOfLines={big ? 4 : 2}>
        {name}
      </AppText>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: spacing.xs }}>
        <StatusBadge status={item.status} label={backup ? 'Backup plan' : undefined} />
        {showTrip ? (
          <AppText variant="caption" tone="muted" numberOfLines={1}>
            {trip.title}
          </AppText>
        ) : null}
      </View>
    </View>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${formatTime(item.start)} to ${formatTime(item.end)}, ${name}${backup ? ', backup plan' : ''}, ${trip.title}`}
      accessibilityHint="Opens the trip's plan"
      onPress={() => open(entry)}
      style={({ pressed }) => ({
        flexDirection: big ? 'column' : 'row',
        alignItems: big ? 'stretch' : 'center',
        gap: big ? spacing.xs : spacing.md,
        minHeight: 64,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.md,
        backgroundColor: pressed ? colors.surfaceMuted : 'transparent',
        opacity: backup ? 0.75 : 1,
      })}>
      {big ? (
        <>
          <AppText variant="label">
            {formatTime(item.start)} to {formatTime(item.end)}
          </AppText>
          {details}
        </>
      ) : (
        <>
          <View style={{ width: 78 }}>
            <AppText variant="label" numberOfLines={1} adjustsFontSizeToFit>
              {formatTime(item.start)}
            </AppText>
            <AppText variant="caption" tone="muted">
              {formatTime(item.end)}
            </AppText>
          </View>
          {cat ? <IconTile sf={cat.sf} lucide={cat.lucide} color={cat.color} size={36} /> : null}
          {details}
          <Icon sf="chevron.right" fallback={ChevronRight} size={14} color={colors.textMuted} />
        </>
      )}
    </Pressable>
  );
}
