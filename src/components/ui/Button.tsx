import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';

import type { ReactNode } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, View, type PressableProps } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

import { HAS_LIQUID_GLASS } from '@/components/glass/glassSupport';
import { NativeGlassButton } from '@/components/glass/NativeGlassButton';
import { useTheme } from '@/theme';

import { AppText } from './AppText';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

export type ButtonProps = Omit<PressableProps, 'children' | 'style'> & {
  /** The words on the button. Also what the screen reader says. */
  label: string;
  variant?: ButtonVariant;
  /** Shows a spinner and blocks taps while something is saving. */
  loading?: boolean;
  /** An icon shown before the label (decoration only). */
  icon?: ReactNode;
  /** Stretch to the full width of the parent. */
  fullWidth?: boolean;
  /** Small vibration on tap. Default: true. */
  haptics?: boolean;
  /** "lg" is the big 56-point pill used for the main action on a screen. */
  size?: 'md' | 'lg';
};

/**
 * The main button.
 *
 * Accessibility built in:
 * - At least 48 points tall (big enough to tap easily).
 * - Screen reader hears the label + "button", and "dimmed" or "busy"
 *   when it's disabled or loading.
 * - Shrinks slightly when pressed, but NOT if the user turned on
 *   Reduce Motion in their phone settings.
 */
export function Button({
  label,
  variant = 'primary',
  loading = false,
  disabled,
  icon,
  fullWidth = false,
  haptics = true,
  size = 'md',
  onPress,
  accessibilityHint,
  ...rest
}: ButtonProps) {
  const { colors, radius, spacing, minTapTarget, motion } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const isDisabled = Boolean(disabled || loading);

  const palette = {
    primary: { bg: colors.primary, fg: colors.onPrimary, border: colors.primary },
    secondary: { bg: colors.surface, fg: colors.text, border: colors.border },
    ghost: { bg: 'transparent', fg: colors.primary, border: 'transparent' },
    danger: { bg: colors.danger, fg: colors.onDanger, border: colors.danger },
  }[variant];

  // The big main button is a blue gradient pill (white text, 19 pt bold = "large text", passes 3 : 1).
  const gradient = variant === 'primary' && size === 'lg';
  const fg = gradient ? '#FFFFFF' : palette.fg;

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));

  // iPhone on iOS 26+: use Apple's own Liquid Glass button (drawn by SwiftUI).
  if (HAS_LIQUID_GLASS && !isDisabled && (variant === 'primary' || variant === 'secondary')) {
    return (
      <NativeGlassButton
        label={label}
        prominent={variant === 'primary'}
        fullWidth={fullWidth}
        large={size === 'lg'}
        onPress={() => onPress?.({} as never)}
      />
    );
  }

  return (
    // The outer Animated.View does the "shrink on press" animation.
    // The inner Pressable handles taps and colors.
    <Animated.View style={[{ alignSelf: fullWidth ? 'stretch' : 'flex-start' }, animatedStyle]}>
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      disabled={isDisabled}
      hitSlop={4}
      onPressIn={() => {
        if (!reduceMotion) scale.set(withSpring(0.97, motion.spring));
      }}
      onPressOut={() => {
        if (!reduceMotion) scale.set(withSpring(1, motion.spring));
      }}
      onPress={(event) => {
        if (haptics) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress?.(event);
      }}
      style={({ pressed }: { pressed: boolean }) => [
        styles.base,
        {
          minHeight: size === 'lg' ? 56 : minTapTarget,
          minWidth: minTapTarget,
          borderRadius: radius.pill,
          paddingHorizontal: size === 'lg' ? spacing.xl : spacing.lg,
          backgroundColor: gradient ? 'transparent' : pressed && variant === 'primary' ? colors.primaryPressed : palette.bg,
          borderColor: gradient ? 'transparent' : palette.border,
          borderWidth: gradient ? 0 : 1.5,
          overflow: 'hidden',
          opacity: isDisabled ? 0.5 : pressed && variant !== 'primary' ? 0.75 : 1,
        },
      ]}
      {...rest}>
      {gradient ? <LinearGradient colors={['#5AA4FF', '#1D64D8']} style={StyleSheet.absoluteFill} /> : null}
      {loading ? (
        <ActivityIndicator color={fg} accessibilityElementsHidden />
      ) : (
        <View style={[styles.row, { gap: spacing.sm }]}>
          {icon ? (
            <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {icon}
            </View>
          ) : null}
          <AppText variant={size === 'lg' ? 'bodyStrong' : 'label'} style={[{ color: fg }, gradient && { fontSize: 19, fontWeight: '700' }]}>
            {label}
          </AppText>
        </View>
      )}
    </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  base: {
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  row: { flexDirection: 'row', alignItems: 'center' },
});
