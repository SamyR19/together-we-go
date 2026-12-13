import { router, useLocalSearchParams } from 'expo-router';
import { ExternalLink, Plus } from 'lucide-react-native';
import { useState } from 'react';
import { Linking, View } from 'react-native';

import { Chip } from '@/components/Chip';
import { EmptyState } from '@/components/EmptyState';
import { Missing } from '@/components/trip/Missing';
import { PlaceMeta } from '@/components/trip/PlaceMeta';
import { VoteButtons } from '@/components/trip/VoteButtons';
import { AppText, Button, Card, Screen } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import { PLACE_CATEGORIES } from '@/domain/categories';
import type { PlaceCategory } from '@/domain/types';
import { useTheme } from '@/theme';

/** IDEAS INBOX: every idea the group has saved, with the original link kept. */
export default function IdeasInbox() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = useTrip(id);
  const { state, dispatch } = useStore();
  const { colors, spacing } = useTheme();
  const [filter, setFilter] = useState<PlaceCategory | 'all'>('all');

  if (!trip) return <Missing />;
  const used = [...new Set(trip.places.map((p) => p.category))];
  const shown = trip.places.filter((p) => filter === 'all' || p.category === filter);

  return (
    <Screen>
      <Button
        label="Add an idea"
        size="lg"
        fullWidth
        icon={<Plus size={22} color={colors.onPrimary} />}
        onPress={() => router.push(`/trip/${trip.id}/add-idea`)}
      />
      <AppText variant="small" tone="muted">
        Paste a TikTok, Instagram, YouTube, or Maps link, or add a place by hand.
      </AppText>

      {used.length > 1 ? (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm }}>
          <Chip label={`All ${trip.places.length}`} selected={filter === 'all'} onPress={() => setFilter('all')} />
          {used.map((c) => (
            <Chip
              key={c}
              emoji={PLACE_CATEGORIES[c].emoji}
              label={`${PLACE_CATEGORIES[c].label} ${trip.places.filter((p) => p.category === c).length}`}
              selected={filter === c}
              onPress={() => setFilter(c)}
            />
          ))}
        </View>
      ) : null}

      {shown.length === 0 ? (
        <EmptyState emoji="💡" title="No ideas yet" body="Found something cool on TikTok or Instagram? Share or paste the link here." />
      ) : (
        shown.map((place) => {
          const myVote = trip.votes.find((v) => v.placeId === place.id && v.userId === state.meId)?.choice;
          return (
            <Card key={place.id}>
              <AppText variant="heading">{place.name}</AppText>
              <PlaceMeta place={place} submittedByName={state.people[place.submittedBy]?.name} />
              {place.notes ? <AppText variant="small">{place.notes}</AppText> : null}
              <VoteButtons
                value={myVote}
                placeName={place.name}
                onChange={(choice) => dispatch({ type: 'vote', tripId: trip.id, placeId: place.id, choice })}
              />
              <View style={{ flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' }}>
                {place.sourceUrl ? (
                  <Button
                    label="Open original"
                    variant="ghost"
                    icon={<ExternalLink size={18} color={colors.primary} />}
                    onPress={() => void Linking.openURL(place.sourceUrl!)}
                    accessibilityHint="Opens the original post or map link"
                  />
                ) : null}
                {place.submittedBy === state.meId ? (
                  <Button
                    label="Remove"
                    variant="ghost"
                    onPress={() => dispatch({ type: 'removePlace', tripId: trip.id, placeId: place.id })}
                  />
                ) : null}
              </View>
            </Card>
          );
        })
      )}
    </Screen>
  );
}
