import { router } from 'expo-router';
import { View } from 'react-native';

import { AppText, Button } from '@/components/ui';
import { useTheme } from '@/theme';

/** Shown if a trip link points to a trip that isn't on this phone. */
export function Missing() {
  const { spacing } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', padding: spacing.xl, gap: spacing.md }}>
      <AppText variant="heading">Trip not found</AppText>
      <AppText tone="muted" style={{ textAlign: 'center' }}>
        It may have been removed, or you left it.
      </AppText>
      <Button label="Back to my trips" onPress={() => router.replace('/')} />
    </View>
  );
}
