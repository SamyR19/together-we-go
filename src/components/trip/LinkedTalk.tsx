import { router } from 'expo-router';
import { MessageCircle } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { AppText } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import { messagesAbout } from '@/services/chatLinks';
import { useTheme } from '@/theme';

/**
 * US-30, the other side: on an idea or plan item, show the latest chat
 * message linked to it. Tapping opens the chat.
 */
export function LinkedTalk({ tripId, kind, id }: { tripId: string; kind: 'place' | 'item'; id: string }) {
  const trip = useTrip(tripId);
  const { state } = useStore();
  const { colors, spacing, radius } = useTheme();
  if (!trip) return null;
  const talk = messagesAbout(trip, kind, id);
  if (talk.length === 0) return null;
  const last = talk[talk.length - 1];
  const who = last.senderId === state.meId ? 'You' : (state.people[last.senderId]?.name ?? 'Someone');
  const more = talk.length > 1 ? ` (+${talk.length - 1} more)` : '';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${talk.length} chat ${talk.length === 1 ? 'message' : 'messages'} about this. Latest from ${who}: ${last.body}`}
      accessibilityHint="Opens the trip chat"
      onPress={() => router.push({ pathname: '/chat', params: { id: tripId } })}
      style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center', backgroundColor: colors.surfaceMuted, borderRadius: radius.md, padding: spacing.sm + 2, minHeight: 44 }}>
      <Icon sf="bubble.left.fill" fallback={MessageCircle} size={14} color={colors.primary} />
      <View style={{ flex: 1 }}>
        <AppText variant="small" numberOfLines={2}>
          <AppText variant="small" style={{ fontWeight: '600' }}>
            {who}:
          </AppText>{' '}
          {last.body}
          {more}
        </AppText>
      </View>
    </Pressable>
  );
}
