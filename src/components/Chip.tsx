import * as Haptics from 'expo-haptics';
import { Pressable } from 'react-native';

import { AppText } from '@/components/ui';
import { useTheme } from '@/theme';

/** A small pill you can turn on and off, like an interest tag. */
export function Chip({
  label,
  selected,
  onPress,
  emoji,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  emoji?: string;
}) {
  const { colors, radius, spacing } = useTheme();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      accessibilityLabel={label}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      style={({ pressed }) => ({
        minHeight: 44,
        paddingHorizontal: spacing.lg,
        borderRadius: radius.pill,
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.status.flexible.bg : pressed ? colors.surfaceMuted : colors.surface,
      })}>
      <AppText variant="label" style={{ color: selected ? colors.primary : colors.text }}>
        {selected ? '✓ ' : ''}
        {emoji ? `${emoji} ` : ''}
        {label}
      </AppText>
    </Pressable>
  );
}
