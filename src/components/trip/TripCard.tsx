import { ChevronRight } from 'lucide-react-native';
import { View } from 'react-native';

import { AvatarStack } from '@/components/Avatar';
import { AppText, Card, StatusBadge } from '@/components/ui';
import { useStore } from '@/data/store';
import type { Trip } from '@/domain/types';
import { formatDateRange } from '@/services/time';
import { useTheme } from '@/theme';

/** One trip on the Home screen. The whole card is one button. */
export function TripCard({ trip, onPress }: { trip: Trip; onPress: () => void }) {
  const { state } = useStore();
  const { colors, spacing, radius } = useTheme();
  const people = trip.members.map((m) => state.people[m.userId]).filter(Boolean);
  const needVote = trip.places.filter((p) => !trip.votes.some((v) => v.placeId === p.id && v.userId === state.meId)).length;
  const myFitDone = trip.members.find((m) => m.userId === state.meId)?.groupFitDone;

  const label = `${trip.title}, ${trip.destination}, ${formatDateRange(trip.startDate, trip.endDate)}, ${people.length} people${
    needVote ? `, ${needVote} ideas need your vote` : ''
  }`;

  return (
    <Card onPress={onPress} accessibilityLabel={label} accessibilityHint="Opens the trip">
      <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
        <View
          style={{
            width: 64,
            height: 64,
            borderRadius: radius.lg,
            backgroundColor: colors.status.flexible.bg,
            alignItems: 'center',
            justifyContent: 'center',
          }}>
          <AppText style={{ fontSize: 34, lineHeight: 42 }}>{trip.coverEmoji}</AppText>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="heading" numberOfLines={2}>
            {trip.title}
          </AppText>
          <AppText variant="small" tone="muted">
            {trip.destination} · {formatDateRange(trip.startDate, trip.endDate)}
          </AppText>
        </View>
        <ChevronRight size={22} color={colors.textMuted} />
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: spacing.sm }}>
        <AvatarStack people={people} size={30} />
        {!myFitDone ? (
          <StatusBadge status="needsVote" label="Do Group Fit" />
        ) : needVote > 0 ? (
          <StatusBadge status="needsVote" label={`${needVote} to vote on`} />
        ) : (
          <StatusBadge status="confirmed" label="All caught up" />
        )}
      </View>
    </Card>
  );
}
