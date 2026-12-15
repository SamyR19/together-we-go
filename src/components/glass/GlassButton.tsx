import * as Haptics from 'expo-haptics';
import type { LucideIcon } from 'lucide-react-native';
import { Pressable, View, type StyleProp, type ViewStyle } from 'react-native';

import { Icon, type SFSymbol } from '@/components/Icon';
import { AppText } from '@/components/ui';
import { useTheme } from '@/theme';

import { Glass } from './Glass';
import { HAS_LIQUID_GLASS } from './glassSupport';
import { NativeGlassButton } from './NativeGlassButton';

/** Same blue in light and dark mode, so white text on it always passes contrast (5.9 : 1). */
export const BRAND_BLUE = '#1D64D8';

/**
 * A pill-shaped glass button that floats over content.
 * `prominent` tints the glass with our brand blue for the main action.
 * At least 50 points tall.
 */
export function GlassButton({
  label,
  icon,
  onPress,
  prominent,
  accessibilityHint,
  style,
}: {
  label: string;
  icon?: { sf: SFSymbol; fallback: LucideIcon };
  onPress: () => void;
  prominent?: boolean;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}) {
  const { colors, radius, spacing } = useTheme();
  const fg = prominent ? '#FFFFFF' : colors.text;
  if (HAS_LIQUID_GLASS) return <NativeGlassButton label={label} onPress={onPress} prominent={!!prominent} large />;
  return (
    <Glass interactive tint={prominent ? BRAND_BLUE : undefined} style={[{ borderRadius: radius.pill }, style]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityHint={accessibilityHint}
        onPress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          onPress();
        }}
        style={{ minHeight: 52, paddingHorizontal: spacing.xl, justifyContent: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm }}>
          {icon ? <Icon sf={icon.sf} fallback={icon.fallback} size={19} color={fg} /> : null}
          <AppText variant="bodyStrong" style={{ color: fg }}>
            {label}
          </AppText>
        </View>
      </Pressable>
    </Glass>
  );
}
