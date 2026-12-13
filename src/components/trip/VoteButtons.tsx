import * as Haptics from 'expo-haptics';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui';
import type { VoteChoice } from '@/domain/types';
import { useTheme } from '@/theme';

const CHOICES: { choice: VoteChoice; label: string; emoji: string }[] = [
  { choice: 'yes', label: 'Yes', emoji: '👍' },
  { choice: 'maybe', label: 'Maybe', emoji: '🤔' },
  { choice: 'no', label: 'Pass', emoji: '👎' },
];

/** Three big vote buttons. Each has an emoji AND a word. Tap your vote again to clear it. */
export function VoteButtons({
  value,
  onChange,
  placeName,
}: {
  value: VoteChoice | undefined;
  onChange: (choice: VoteChoice | null) => void;
  placeName: string;
}) {
  const { colors, spacing, radius } = useTheme();
  return (
    <View style={{ flexDirection: 'row', gap: spacing.sm }} accessibilityRole="radiogroup" accessibilityLabel={`Your vote for ${placeName}`}>
      {CHOICES.map((c) => {
        const selected = value === c.choice;
        return (
          <Pressable
            key={c.choice}
            accessibilityRole="radio"
            accessibilityState={{ checked: selected }}
            accessibilityLabel={`${c.label} for ${placeName}`}
            onPress={() => {
              void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              onChange(selected ? null : c.choice);
            }}
            style={({ pressed }) => ({
              flex: 1,
              minHeight: 48,
              borderRadius: radius.pill,
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
              gap: 4,
              borderWidth: 1.5,
              borderColor: selected ? colors.primary : colors.border,
              backgroundColor: selected ? colors.primary : pressed ? colors.surfaceMuted : colors.surface,
            })}>
            <AppText importantForAccessibility="no">{c.emoji}</AppText>
            <AppText variant="label" style={{ color: selected ? colors.onPrimary : colors.text }} numberOfLines={1}>
              {c.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
