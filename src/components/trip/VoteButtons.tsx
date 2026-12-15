import * as Haptics from 'expo-haptics';
import { CircleQuestionMark, ThumbsDown, ThumbsUp, type LucideIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Icon, type SFSymbol } from '@/components/Icon';
import { AppText } from '@/components/ui';
import type { VoteChoice } from '@/domain/types';
import { useTheme } from '@/theme';

const CHOICES: { choice: VoteChoice; label: string; sf: SFSymbol; lucide: LucideIcon }[] = [
  { choice: 'yes', label: 'Yes', sf: 'hand.thumbsup.fill', lucide: ThumbsUp },
  { choice: 'maybe', label: 'Maybe', sf: 'questionmark.circle.fill', lucide: CircleQuestionMark },
  { choice: 'no', label: 'Pass', sf: 'hand.thumbsdown.fill', lucide: ThumbsDown },
];

/** Three big vote buttons. Each has an icon AND a word. Tap your vote again to clear it. */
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
              gap: 6,
              borderWidth: 1.5,
              borderColor: selected ? colors.primary : colors.border,
              backgroundColor: selected ? colors.primary : pressed ? colors.surfaceMuted : colors.surface,
            })}>
            <Icon sf={c.sf} fallback={c.lucide} size={16} color={selected ? colors.onPrimary : colors.textMuted} />
            <AppText variant="label" style={{ color: selected ? colors.onPrimary : colors.text }} numberOfLines={1}>
              {c.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
