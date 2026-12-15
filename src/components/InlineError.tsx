import { TriangleExclamationPoint } from 'lucide-react-native';
import { View } from 'react-native';

import { AppText } from '@/components/ui';
import { useTheme } from '@/theme';

import { Icon } from './Icon';

/** A red warning with an icon AND words (never color alone). Read out right away. */
export function InlineError({ children }: { children: string }) {
  const { colors, spacing } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        gap: spacing.sm,
        alignItems: 'flex-start',
      }}
      accessibilityLiveRegion="polite">
      <Icon sf="exclamationmark.triangle.fill" fallback={TriangleExclamationPoint} size={16} color={colors.danger} />
      <AppText tone="danger" accessibilityRole="alert" style={{ flex: 1 }}>
        {children}
      </AppText>
    </View>
  );
}
