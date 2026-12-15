import * as Haptics from 'expo-haptics';
import { Check } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { IconTile } from '@/components/IconTile';
import { AppText } from '@/components/ui';
import type { IconSpec } from '@/domain/categories';
import { useTheme } from '@/theme';

/** A small pill you can turn on and off, like an interest tag. */
export function Chip({
  label,
  selected,
  onPress,
  icon,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
  /** A small colored icon tile before the words. */
  icon?: IconSpec;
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
        paddingLeft: icon ? spacing.sm : spacing.lg,
        paddingRight: spacing.lg,
        borderRadius: radius.pill,
        justifyContent: 'center',
        borderWidth: 1.5,
        borderColor: selected ? colors.primary : colors.border,
        backgroundColor: selected ? colors.status.flexible.bg : pressed ? colors.surfaceMuted : colors.surface,
      })}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        {icon ? <IconTile {...icon} size={28} /> : null}
        {selected && !icon ? <Icon sf="checkmark" fallback={Check} size={14} color={colors.primary} /> : null}
        <AppText variant="label" style={{ color: selected ? colors.primary : colors.text }}>
          {label}
        </AppText>
      </View>
    </Pressable>
  );
}
