import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/ui';
import { useTheme } from '@/theme';

/**
 * An iPhone-style "inset grouped" list section: a small heading,
 * a rounded white box of rows with thin lines between them, and an
 * optional note underneath.
 */
export function Section({ title, footer, children }: { title?: string; footer?: string; children: ReactNode }) {
  const { colors, spacing, radius } = useTheme();
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View style={{ gap: spacing.sm }}>
      {title ? (
        <AppText variant="label" tone="muted" accessibilityRole="header" style={{ paddingHorizontal: spacing.lg, textTransform: 'uppercase', fontSize: 13, letterSpacing: 0.4 }}>
          {title}
        </AppText>
      ) : null}
      <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl - 4, borderCurve: 'continuous', overflow: 'hidden' }}>
        {rows.map((row, i) => (
          <Fragment key={row.key ?? i}>
            {i > 0 ? <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border, marginLeft: 60 }} /> : null}
            {row}
          </Fragment>
        ))}
      </View>
      {footer ? (
        <AppText variant="caption" tone="muted" style={{ paddingHorizontal: spacing.lg }}>
          {footer}
        </AppText>
      ) : null}
    </View>
  );
}
