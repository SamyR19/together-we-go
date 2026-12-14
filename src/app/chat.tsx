import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ArrowUp, Link } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { Glass } from '@/components/glass/Glass';
import { BRAND_BLUE } from '@/components/glass/GlassButton';
import { Icon } from '@/components/Icon';
import { Missing } from '@/components/trip/Missing';
import { AppText } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import { stackOptions } from '@/navigation/stackOptions';
import { formatTime } from '@/services/time';
import { validateMessage } from '@/services/validation';
import { maxFontScale, useTheme } from '@/theme';

/**
 * TRIP CHAT. Messages scroll under a floating glass message bar.
 * A message can link to an idea, so talk stays tied to the plan.
 */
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
  const canSend = text.trim().length > 0;

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Stack.Screen options={{ ...stackOptions(colors), headerShown: true, title: trip.title }} />
      <FlatList
        ref={list}
        data={trip.messages}
        keyExtractor={(m) => m.id}
        contentInsetAdjustmentBehavior="automatic"
        keyboardDismissMode="interactive"
        contentContainerStyle={{ padding: spacing.lg, paddingBottom: 110 + insets.bottom, gap: spacing.md }}
        onContentSizeChange={() => list.current?.scrollToEnd({ animated: false })}
        renderItem={({ item, index }) => {
          const mine = item.senderId === state.meId;
          const person = state.people[item.senderId];
          const prev = trip.messages[index - 1];
          const firstInRun = !prev || prev.senderId !== item.senderId;
          const linked = item.linkedPlaceId ? trip.places.find((p) => p.id === item.linkedPlaceId) : undefined;
          return (
            <View
              style={{ flexDirection: mine ? 'row-reverse' : 'row', gap: spacing.sm, alignItems: 'flex-end' }}
              accessible
              accessibilityLabel={`${mine ? 'You' : person?.name} at ${formatTime(item.createdAt)}: ${item.body}${linked ? `. Linked idea: ${linked.name}` : ''}`}>
              {!mine ? <View style={{ width: 30 }}>{person ? <Avatar person={person} size={30} /> : null}</View> : null}
              <View style={{ maxWidth: '78%', gap: 4, alignItems: mine ? 'flex-end' : 'flex-start' }}>
                {!mine && firstInRun ? (
                  <AppText variant="caption" tone="muted" style={{ marginLeft: spacing.sm }}>
                    {person?.name} · {formatTime(item.createdAt)}
                  </AppText>
                ) : null}
                <View
                  style={{
                    backgroundColor: mine ? BRAND_BLUE : colors.surface,
                    borderRadius: 20,
                    borderCurve: 'continuous',
                    paddingHorizontal: spacing.md + 2,
                    paddingVertical: spacing.sm + 2,
                  }}>
                  <AppText style={{ color: mine ? '#FFFFFF' : colors.text }}>{item.body}</AppText>
                </View>
                {linked ? (
                  <Pressable
                    accessibilityRole="link"
                    accessibilityLabel={`Open idea: ${linked.name}`}
                    onPress={() => router.push(`/trip/${trip.id}/ideas`)}
                    style={{ backgroundColor: colors.surfaceMuted, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Icon sf="link" fallback={Link} size={12} color={colors.primary} />
                      <AppText variant="caption">{linked.name}</AppText>
                    </View>
                  </Pressable>
                ) : null}
              </View>
            </View>
          );
        }}
      />

      <View style={{ position: 'absolute', left: spacing.md, right: spacing.md, bottom: Math.max(insets.bottom, spacing.md) }}>
        {error ? (
          <AppText variant="caption" tone="danger" accessibilityLiveRegion="polite" style={{ marginBottom: 6, marginLeft: spacing.lg }}>
            {error}
          </AppText>
        ) : null}
        <Glass style={{ borderRadius: 26 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm, padding: 6, paddingLeft: spacing.lg }}>
            <TextInput
              accessibilityLabel="Message"
              accessibilityHint={error}
              placeholder="Message"
              placeholderTextColor={colors.textMuted}
              value={text}
              onChangeText={(t) => {
                setText(t);
                setError(undefined);
              }}
              multiline
              maxLength={1100}
              maxFontSizeMultiplier={maxFontScale}
              style={[typography.body, { flex: 1, minHeight: 40, maxHeight: 120, paddingTop: 9, paddingBottom: 9, color: colors.text }]}
            />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Send message"
              accessibilityState={{ disabled: !canSend }}
              onPress={send}
              hitSlop={6}
              style={{ width: 40, height: 40, borderRadius: 20, backgroundColor: canSend ? BRAND_BLUE : colors.surfaceMuted, alignItems: 'center', justifyContent: 'center' }}>
              <Icon sf="arrow.up" fallback={ArrowUp} size={18} color={canSend ? '#FFFFFF' : colors.textMuted} />
            </Pressable>
          </View>
        </Glass>
      </View>
    </KeyboardAvoidingView>
  );
}
