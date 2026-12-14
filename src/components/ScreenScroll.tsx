import type { ReactNode } from 'react';
import { ScrollView, type ScrollViewProps } from 'react-native';

import { useTheme } from '@/theme';

/**
 * The scrolling body of a screen. On iPhone, it slides under the glass
 * header and tab bar, and the system keeps content from hiding behind them.
 * It must be the screen's first child so the big title can shrink on scroll.
 */
export function ScreenScroll({ children, ...rest }: ScrollViewProps & { children: ReactNode }) {
  const { colors, spacing } = useTheme();
  return (
    <ScrollView
      contentInsetAdjustmentBehavior="automatic"
      keyboardDismissMode="interactive"
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={{ padding: spacing.lg, paddingBottom: spacing.xxxl * 2, gap: spacing.xl }}
      {...rest}>
      {children}
    </ScrollView>
  );
}
