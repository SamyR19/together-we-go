import * as Haptics from 'expo-haptics';
import { ChevronRight, type LucideIcon } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { Icon, type SFSymbol } from '@/components/Icon';
import { AppText } from '@/components/ui';
import { useTheme } from '@/theme';

export type RowProps = {
  title: string;
  subtitle?: string;
  /** Short text on the right, like "4 of 5" or "$120". */
  value?: string;
  /** A colored rounded square with an icon, like the iPhone Settings app. */
  icon?: { sf: SFSymbol; fallback: LucideIcon; color: string };
  /** Anything else on the left (an avatar, an emoji). */
  leading?: ReactNode;
  /** Anything on the right instead of `value`. */
  trailing?: ReactNode;
  onPress?: () => void;
  accessibilityHint?: string;
  destructive?: boolean;
};

/** One row in a Section. Tappable rows show a chevron (›) and are 56+ points tall. */
export function Row({ title, subtitle, value, icon, leading, trailing, onPress, accessibilityHint, destructive }: RowProps) {
  const { colors, spacing } = useTheme();
  const label = [title, subtitle, value].filter(Boolean).join(', ');

  const body = (pressed: boolean) => (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: 56,
        paddingHorizontal: spacing.lg,
        paddingVertical: spacing.sm + 2,
        backgroundColor: pressed ? colors.surfaceMuted : 'transparent',
      }}>
      {icon ? (
        <View style={{ width: 32, height: 32, borderRadius: 9, borderCurve: 'continuous', backgroundColor: icon.color, alignItems: 'center', justifyContent: 'center' }}>
          <Icon sf={icon.sf} fallback={icon.fallback} size={17} color="#FFFFFF" />
        </View>
      ) : null}
      {leading}
      <View style={{ flex: 1, gap: 1 }}>
        <AppText variant="body" style={destructive ? { color: colors.danger } : undefined}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="small" tone="muted">
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {trailing ??
        (value ? (
          <AppText variant="body" tone="muted">
            {value}
          </AppText>
        ) : null)}
      {onPress ? <ChevronRight size={18} color={colors.borderStrong} strokeWidth={2.5} /> : null}
    </View>
  );

  if (!onPress) {
    return (
      <View accessible accessibilityLabel={label}>
        {body(false)}
      </View>
    );
  }
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}>
      {({ pressed }) => body(pressed)}
    </Pressable>
  );
}
