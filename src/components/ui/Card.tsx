import type { ReactNode } from 'react';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { useTheme } from '@/theme';

export type CardProps = {
  children: ReactNode;
  /** If set, the whole card becomes one tappable button. */
  onPress?: () => void;
  /**
   * What the screen reader says for a tappable card, like
   * "Kayak tour, Saturday 2 PM, confirmed". Required when onPress is set,
   * so the card is read as ONE clear item instead of many small pieces.
   */
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
};

/**
 * A rounded box that groups related info (a trip, an idea, a vote).
 */
export function Card({ children, onPress, accessibilityLabel, accessibilityHint, style }: CardProps) {
  const { colors, radius, spacing } = useTheme();
  const base: ViewStyle = {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderWidth: 1,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.sm,
  };

  if (!onPress) {
    return <View style={[base, style]}>{children}</View>;
  }

  if (__DEV__ && !accessibilityLabel) {
    console.warn('Card: add an accessibilityLabel when the card is tappable.');
  }

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityHint={accessibilityHint}
      onPress={onPress}
      style={({ pressed }) => [
        base,
        pressed && { backgroundColor: colors.surfaceMuted },
        style,
      ]}>
      {children}
    </Pressable>
  );
}
