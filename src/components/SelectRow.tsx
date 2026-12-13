import * as Haptics from 'expo-haptics';
import { Check } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui';
import { useTheme } from '@/theme';

/**
 * A list row with a round check on the right (single or multiple
 * choice). The whole row is the tap target, not just the circle.
 */
export function SelectRow({
  label,
  detail,
  leading,
  selected,
  onPress,
  mode = 'radio',
}: {
  label: string;
  detail?: string;
  leading?: ReactNode;
  selected: boolean;
  onPress: () => void;
  mode?: 'radio' | 'checkbox';
}) {
  const { colors, spacing, radius } = useTheme();
  return (
    <Pressable
      accessibilityRole={mode}
      accessibilityState={{ checked: selected }}
      accessibilityLabel={detail ? `${label}, ${detail}` : label}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        gap: spacing.md,
        minHeight: 56,
        paddingHorizontal: spacing.md,
        borderRadius: radius.lg,
        backgroundColor: selected ? colors.status.flexible.bg : pressed ? colors.surfaceMuted : 'transparent',
      })}>
      {leading}
      <View style={{ flex: 1 }}>
        <AppText variant="bodyStrong">{label}</AppText>
        {detail ? (
          <AppText variant="small" tone="muted">
            {detail}
          </AppText>
        ) : null}
      </View>
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: 14,
          borderWidth: 2,
          borderColor: selected ? colors.primary : colors.borderStrong,
          backgroundColor: selected ? colors.primary : 'transparent',
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        {selected ? <Check size={16} color={colors.onPrimary} strokeWidth={3} /> : null}
      </View>
    </Pressable>
  );
}
