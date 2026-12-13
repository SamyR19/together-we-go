import { router, useLocalSearchParams } from 'expo-router';
import { Send } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { Missing } from '@/components/trip/Missing';
import { AppText, Card, IconButton } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import { formatTime } from '@/services/time';
import { validateMessage } from '@/services/validation';
import { maxFontScale, useTheme } from '@/theme';

/** TRIP CHAT: messages can link to an idea, so talk stays tied to the plan. */
export default function Chat() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = useTrip(id);
  const { state, dispatch } = useStore();
  const { colors, spacing, radius, typography } = useTheme();
  const insets = useSafeAreaInsets();
  const [text, setText] = useState('');
  const [error, setError] = useState<string>();
  const list = useRef<FlatList>(null);
  if (!trip) return <Missing />;

  const send = () => {
    const err = validateMessage(text);
    if (err) return setError(err);
    dispatch({ type: 'sendMessage', tripId: trip.id, body: text });
    setText('');
    setError(undefined);
    setTimeout(() => list.current?.scrollToEnd({ animated: true }), 50);
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={100}>
      <FlatList
        ref={list}
        data={trip.messages}
        keyExtractor={(m) => m.id}
        contentContainerStyle={{ padding: spacing.lg, gap: spacing.md }}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
        renderItem={({ item }) => {
          const mine = item.senderId === state.meId;
          const person = state.people[item.senderId];
          const linked = item.linkedPlaceId ? trip.places.find((p) => p.id === item.linkedPlaceId) : undefined;
          return (
            <View
              style={{ flexDirection: mine ? 'row-reverse' : 'row', gap: spacing.sm, alignItems: 'flex-end' }}
              accessible
              accessibilityLabel={`${mine ? 'You' : person?.name} at ${formatTime(item.createdAt)}: ${item.body}${linked ? `. Linked idea: ${linked.name}` : ''}`}>
              {!mine && person ? <Avatar person={person} size={32} /> : null}
              <View style={{ maxWidth: '78%', gap: 4 }}>
                {!mine ? (
                  <AppText variant="caption" tone="muted">
                    {person?.name}
                  </AppText>
                ) : null}
                <View
                  style={{
                    backgroundColor: mine ? colors.primary : colors.surface,
                    borderRadius: radius.lg,
                    borderBottomRightRadius: mine ? 4 : radius.lg,
                    borderBottomLeftRadius: mine ? radius.lg : 4,
                    padding: spacing.md,
                    borderWidth: mine ? 0 : 1,
                    borderColor: colors.border,
                  }}>
                  <AppText style={{ color: mine ? colors.onPrimary : colors.text }}>{item.body}</AppText>
                </View>
                {linked ? (
                  <Card onPress={() => router.push(`/trip/${trip.id}/decide`)} accessibilityLabel={`Linked idea: ${linked.name}`} style={{ padding: spacing.sm }}>
                    <AppText variant="small">🔗 {linked.name}</AppText>
                  </Card>
                ) : null}
                <AppText variant="caption" tone="muted" style={{ textAlign: mine ? 'right' : 'left' }}>
                  {formatTime(item.createdAt)}
                </AppText>
              </View>
            </View>
          );
        }}
      />
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'flex-end',
          gap: spacing.sm,
          padding: spacing.md,
          paddingBottom: Math.max(insets.bottom, spacing.md),
          borderTopWidth: 1,
          borderTopColor: colors.border,
          backgroundColor: colors.surface,
        }}>
        <View style={{ flex: 1 }}>
          <TextInput
            accessibilityLabel="Message"
            accessibilityHint={error}
            placeholder="Message the group"
            placeholderTextColor={colors.textMuted}
            value={text}
            onChangeText={(t) => {
              setText(t);
              setError(undefined);
            }}
            multiline
            maxLength={1100}
            maxFontSizeMultiplier={maxFontScale}
            style={[
              typography.body,
              {
                minHeight: 48,
                maxHeight: 120,
                borderRadius: radius.lg,
                borderWidth: 1.5,
                borderColor: error ? colors.danger : colors.borderStrong,
                paddingHorizontal: spacing.md,
                paddingTop: 12,
                color: colors.text,
                backgroundColor: colors.background,
              },
            ]}
          />
          {error ? (
            <AppText variant="caption" tone="danger" accessibilityLiveRegion="polite">
              ⚠️ {error}
            </AppText>
          ) : null}
        </View>
        <IconButton
          accessibilityLabel="Send message"
          onPress={send}
          icon={
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
              <Send size={20} color={colors.onPrimary} />
            </View>
          }
        />
      </View>
    </KeyboardAvoidingView>
  );
}
