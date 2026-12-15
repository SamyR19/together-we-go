import { BlurView } from 'expo-blur';
import { GlassContainer, GlassView } from 'expo-glass-effect';
import type { ReactNode } from 'react';
import { Platform, StyleSheet, View, type ColorValue, type StyleProp, type ViewStyle } from 'react-native';

import { useReduceTransparency } from '@/hooks/useReduceTransparency';
import { useTheme } from '@/theme';

import { HAS_LIQUID_GLASS } from './glassSupport';

export type GlassProps = {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  /** Glass reacts to touch (it flexes and glows). Use on buttons. */
  interactive?: boolean;
  /** Colors the glass, like a stained window. Use for the main action. */
  tint?: ColorValue;
  /** 'clear' is more see-through. Only use it over busy pictures or maps. */
  variant?: 'regular' | 'clear';
};

/**
 * A piece of glass that floats over content.
 *
 * - iPhone on iOS 26+: real Apple Liquid Glass (bends light, reacts to touch).
 * - Older iPhones: a frosted blur.
 * - Android and web: a solid card with a soft shadow.
 * - "Reduce Transparency" on: always solid, so text stays easy to read.
 *
 * Rules from Apple and the Expo docs:
 * - Never fade glass (or anything around it) with opacity below 1. The glass
 *   stops drawing. Slide or scale it instead.
 * - Glass is for CONTROLS that float (buttons, bars, chips),
 * not for content like lists or paragraphs.
 */
export function Glass({ children, style, interactive, tint, variant = 'regular' }: GlassProps) {
  const { colors, scheme } = useTheme();
  const solid = useReduceTransparency();

  if (HAS_LIQUID_GLASS && !solid) {
    return (
      // No overflow: 'hidden' here: clipping cuts off the glass edge highlights.
      <GlassView
        style={style}
        glassEffectStyle={variant}
        isInteractive={interactive}
        tintColor={tint}
        colorScheme={scheme}>
        {children}
      </GlassView>
    );
  }

  const fill = tint ?? colors.surface;
  if (Platform.OS === 'ios' && !solid && !tint) {
    return (
      <View style={[styles.clip, styles.shadow, { borderColor: colors.border, borderWidth: StyleSheet.hairlineWidth }, style]}>
        <BlurView intensity={70} tint={scheme === 'dark' ? 'systemChromeMaterialDark' : 'systemChromeMaterialLight'} style={StyleSheet.absoluteFill} />
        {children}
      </View>
    );
  }
  return (
    <View style={[styles.clip, styles.shadow, { backgroundColor: fill, borderColor: colors.border, borderWidth: tint ? 0 : StyleSheet.hairlineWidth }, style]}>
      {children}
    </View>
  );
}

/**
 * Groups glass pieces so they melt together when close (iOS 26+).
 * On other phones it's just a row/column.
 */
export function GlassGroup({ children, style, spacing = 12 }: { children: ReactNode; style?: StyleProp<ViewStyle>; spacing?: number }) {
  if (HAS_LIQUID_GLASS) {
    return (
      <GlassContainer spacing={spacing} style={style}>
        {children}
      </GlassContainer>
    );
  }
  return <View style={style}>{children}</View>;
}

const styles = StyleSheet.create({
  clip: { overflow: 'hidden' },
  shadow: {
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 6,
  },
});
