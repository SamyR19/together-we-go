import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import { View } from 'react-native';

import { Glass } from '@/components/glass/Glass';
import { Icon } from '@/components/Icon';
import { AppText, IconButton } from '@/components/ui';
import { useTheme } from '@/theme';

/** Title + close button at the top of every slide-up sheet. */
export function SheetHeader({ title, subtitle }: { title: string; subtitle?: string }) {
  const { colors, spacing } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', paddingTop: spacing.lg, gap: spacing.sm }}>
      <View style={{ width: 48 }} />
      <View style={{ flex: 1, alignItems: 'center' }}>
        <AppText variant="heading" style={{ textAlign: 'center' }}>
          {title}
        </AppText>
        {subtitle ? (
          <AppText variant="small" tone="muted" style={{ textAlign: 'center' }}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      <IconButton
        accessibilityLabel="Close"
        onPress={() => router.back()}
        icon={
          <Glass interactive style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' }}>
            <Icon sf="xmark" fallback={X} size={18} color={colors.text} />
          </Glass>
        }
      />
    </View>
  );
}
