import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import { View } from 'react-native';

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
          <View style={{ width: 40, height: 40, borderRadius: 20, borderWidth: 1, borderColor: colors.border, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.surface }}>
            <X size={22} color={colors.text} />
          </View>
        }
      />
    </View>
  );
}
