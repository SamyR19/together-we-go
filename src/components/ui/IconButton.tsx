import * as Haptics from 'expo-haptics';
import type { ReactNode } from 'react';
import { Pressable, type PressableProps } from 'react-native';

import { useTheme } from '@/theme';

export type IconButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  /** The icon to draw. */
  icon: ReactNode;
  /**
   * REQUIRED. What a screen reader says, like "Close" or "Add idea".
   * An icon with no label is invisible to blind users, so TypeScript
   * won't let you forget it.
   */
  accessibilityLabel: string;
};

/** A button that is just an icon. Still 48 x 48 so it's easy to tap. */
export function IconButton({ icon, accessibilityLabel, onPress, disabled, ...rest }: IconButtonProps) {
  const { colors, minTapTarget, radius } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled: Boolean(disabled) }}
      disabled={disabled}
      onPress={(event) => {
        void Haptics.selectionAsync();
        onPress?.(event);
      }}
      style={({ pressed }) => ({
        width: minTapTarget,
        height: minTapTarget,
        borderRadius: radius.pill,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: pressed ? colors.surfaceMuted : 'transparent',
        opacity: disabled ? 0.5 : 1,
      })}
      {...rest}>
      {icon}
    </Pressable>
  );
}
