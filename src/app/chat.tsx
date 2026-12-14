import { router, Stack, useLocalSearchParams } from 'expo-router';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { ArrowUp, Link, Pin } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { ActionSheetIOS, Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { Glass } from '@/components/glass/Glass';
import { BRAND_BLUE } from '@/components/glass/GlassButton';
import { Icon } from '@/components/Icon';
import { Missing } from '@/components/trip/Missing';
import { AppText } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import type { Message } from '@/domain/types';
import { canPin, messageLink, pinnedMessages } from '@/services/chatLinks';
import { stackOptions } from '@/navigation/stackOptions';
import { formatTime } from '@/services/time';
import { validateMessage } from '@/services/validation';
import { maxFontScale, useTheme } from '@/theme';

/**
 * TRIP CHAT. Messages scroll under a floating glass message bar.
 * Long-press a message to link it to an idea or plan item (US-30),
 * so the reason for a choice stays next to it. Organizers can pin.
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
  const organizer = canPin(trip, state.meId);
  const pinned = pinnedMessages(trip);

  const linkMessage = (m: Message) => router.push({ pathname: '/link-message', params: { id: trip.id, messageId: m.id } });
  const togglePin = (m: Message) => {
    dispatch({ type: 'pinMessage', tripId: trip.id, messageId: m.id, pinned: !m.pinned });
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };
  const copy = (m: Message) => void Clipboard.setStringAsync(m.body);

  /** Long-press menu. You can link your own messages; the organizer can link and pin any. */
  const openMenu = (m: Message) => {
    const mine = m.senderId === state.meId;
    const options: { label: string; run: () => void }[] = [];
    if (mine || organizer) options.push({ label: m.linkedPlaceId || m.linkedItemId ? 'Change link…' : 'Link to an idea or plan…', run: () => linkMessage(m) });
    if (organizer) options.push({ label: m.pinned ? 'Unpin' : 'Pin to top', run: () => togglePin(m) });
    options.push({ label: 'Copy text', run: () => copy(m) });
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (Platform.OS === 'ios') {
      ActionSheetIOS.showActionSheetWithOptions({ options: [...options.map((o) => o.label), 'Cancel'], cancelButtonIndex: options.length }, (i) => options[i]?.run());
    } else {
      Alert.alert('Message', undefined, [...options.map((o) => ({ text: o.label, onPress: o.run })), { text: 'Cancel', style: 'cancel' as const }]);
    }
  };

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
        ListEmptyComponent={
          <View style={{ alignItems: 'center', gap: spacing.sm, paddingTop: 120, paddingHorizontal: spacing.xl }}>
            <AppText variant="heading">No messages yet</AppText>
            <AppText tone="muted" style={{ textAlign: 'center' }}>
              Say hi to the group. Long-press any message to link it to an idea or a plan.
            </AppText>
          </View>
        }
        ListHeaderComponent={
          pinned.length > 0 ? (
            <View style={{ gap: spacing.xs, marginBottom: spacing.sm }}>
              {pinned.map((m) => (
                <Pressable
                  key={m.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Pinned by the organizer: ${m.body}`}
                  accessibilityHint={organizer ? 'Long press for options' : undefined}
                  onLongPress={() => openMenu(m)}
                  style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'center', backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md, minHeight: 44 }}>
                  <Icon sf="pin.fill" fallback={Pin} size={14} color={colors.primary} />
                  <AppText variant="small" numberOfLines={2} style={{ flex: 1 }}>
                    {m.body}
                  </AppText>
                </Pressable>
              ))}
            </View>
          ) : undefined
        }
        renderItem={({ item, index }) => {
          const mine = item.senderId === state.meId;
          const person = state.people[item.senderId];
          const prev = trip.messages[index - 1];
          const firstInRun = !prev || prev.senderId !== item.senderId;
          const linked = messageLink(trip, item);
          const canEdit = mine || organizer;
          return (
            <View
              style={{ flexDirection: mine ? 'row-reverse' : 'row', gap: spacing.sm, alignItems: 'flex-end' }}
              accessible
              accessibilityLabel={`${mine ? 'You' : person?.name} at ${formatTime(item.createdAt)}: ${item.body}${item.pinned ? '. Pinned' : ''}${linked ? `. Linked to ${linked.label}` : ''}`}
              accessibilityHint="Actions available"
              accessibilityActions={[
                ...(linked ? [{ name: 'openLink', label: `Open ${linked.label}` }] : []),
                ...(canEdit ? [{ name: 'link', label: 'Link to an idea or plan' }] : []),
                ...(organizer ? [{ name: 'pin', label: item.pinned ? 'Unpin' : 'Pin to top' }] : []),
                { name: 'copy', label: 'Copy text' },
              ]}
              onAccessibilityAction={(e) => {
                const a = e.nativeEvent.actionName;
                if (a === 'openLink' && linked) router.push(linked.path);
                if (a === 'link') linkMessage(item);
                if (a === 'pin') togglePin(item);
                if (a === 'copy') copy(item);
              }}>
              {!mine ? <View style={{ width: 30 }}>{person ? <Avatar person={person} size={30} /> : null}</View> : null}
              <View style={{ maxWidth: '78%', gap: 4, alignItems: mine ? 'flex-end' : 'flex-start' }}>
                {!mine && firstInRun ? (
                  <AppText variant="caption" tone="muted" style={{ marginLeft: spacing.sm }}>
                    {person?.name} · {formatTime(item.createdAt)}
                  </AppText>
                ) : null}
                <Pressable
                  onLongPress={() => openMenu(item)}
                  delayLongPress={350}
                  style={{
                    backgroundColor: mine ? BRAND_BLUE : colors.surface,
                    borderRadius: 20,
                    borderCurve: 'continuous',
                    paddingHorizontal: spacing.md + 2,
                    paddingVertical: spacing.sm + 2,
                  }}>
                  <AppText style={{ color: mine ? '#FFFFFF' : colors.text }}>{item.body}</AppText>
                </Pressable>
                {item.pinned ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                    <Icon sf="pin.fill" fallback={Pin} size={11} color={colors.textMuted} />
                    <AppText variant="caption" tone="muted">
                      Pinned
                    </AppText>
                  </View>
                ) : null}
                {linked ? (
                  <Pressable
                    accessibilityRole="link"
                    accessibilityLabel={`Open ${linked.kind === 'item' ? 'plan item' : 'idea'}: ${linked.label}`}
                    onPress={() => router.push(linked.path)}
                    hitSlop={8}
                    style={{ backgroundColor: colors.surfaceMuted, borderRadius: radius.pill, paddingHorizontal: spacing.md, paddingVertical: spacing.xs + 2 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <Icon sf={linked.kind === 'item' ? 'calendar' : 'link'} fallback={Link} size={12} color={colors.primary} />
                      <AppText variant="caption">{linked.label}</AppText>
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
