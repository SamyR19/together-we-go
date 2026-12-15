import { X } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { IconTile } from '@/components/IconTile';
import { AppText } from '@/components/ui';
import type { IconSpec } from '@/domain/categories';
import { useTheme } from '@/theme';

/**
 * TIP CARD: a soft gray card that points you to your next step.
 * Round icon on the left, a bold title, one line of help, and up to two
 * blue pill buttons. It can have an X to hide it.
 *
 * Use one at a time, near the top of a screen. Never for errors (use
 * InlineError for those).
 */
export function TipCard({ icon, title, body, actions, onDismiss }: { icon: IconSpec; title: string; body: string; actions?: ReactNode; onDismiss?: () => void }) {
  const { colors, spacing } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: spacing.md,
        padding: spacing.lg,
        paddingRight: onDismiss ? spacing.xl + spacing.md : spacing.lg,
        backgroundColor: colors.surfaceMuted,
        borderRadius: 24,
        borderCurve: 'continuous',
      }}>
      <IconTile {...icon} size={52} />
      <View style={{ flex: 1, gap: spacing.xs }}>
        <AppText variant="bodyStrong" accessibilityRole="header">
          {title}
        </AppText>
        <AppText tone="muted">{body}</AppText>
        {actions ? <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.sm }}>{actions}</View> : null}
      </View>
      {onDismiss ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Hide tip: ${title}`}
          onPress={onDismiss}
          hitSlop={12}
          style={{ position: 'absolute', top: spacing.md, right: spacing.md, width: 28, height: 28, borderRadius: 14, backgroundColor: colors.borderStrong, alignItems: 'center', justifyContent: 'center' }}>
          <Icon sf="xmark" fallback={X} size={13} color="#FFFFFF" />
        </Pressable>
      ) : null}
    </View>
  );
}

/** A small blue pill button with an icon, for use inside a TipCard. */
export function PillAction({ label, sf, fallback, onPress }: { label: string; sf: IconSpec['sf']; fallback: IconSpec['lucide']; onPress: () => void }) {
  const { colors } = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
        minHeight: 44,
        paddingHorizontal: 16,
        borderRadius: 22,
        backgroundColor: pressed ? colors.primaryPressed : colors.primary,
      })}>
      <Icon sf={sf} fallback={fallback} size={17} color={colors.onPrimary} />
      <AppText variant="label" style={{ color: colors.onPrimary }}>
        {label}
      </AppText>
    </Pressable>
  );
}
