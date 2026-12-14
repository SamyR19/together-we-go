import * as Haptics from 'expo-haptics';
import { Pressable } from 'react-native';

import { AppText } from '@/components/ui';
import { useTheme } from '@/theme';

import { Glass } from './Glass';
import { BRAND_BLUE } from './GlassButton';

/** A small glass pill you can turn on and off. Selected = blue glass + check mark. */
export function GlassChip({ label, emoji, selected, onPress }: { label: string; emoji?: string; selected: boolean; onPress: () => void }) {
  const { colors, radius, spacing } = useTheme();
  return (
    <Glass interactive tint={selected ? BRAND_BLUE : undefined} style={{ borderRadius: radius.pill }}>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: selected }}
        accessibilityLabel={label}
        onPress={() => {
          void Haptics.selectionAsync();
          onPress();
        }}
        style={{ minHeight: 44, paddingHorizontal: spacing.lg, justifyContent: 'center' }}>
        <AppText variant="label" style={{ color: selected ? '#FFFFFF' : colors.text }}>
          {selected ? '✓ ' : ''}
          {emoji ? `${emoji} ` : ''}
          {label}
        </AppText>
      </Pressable>
    </Glass>
  );
}
