import { Stack } from 'expo-router';

import { stackOptions } from '@/navigation/stackOptions';
import { useTheme } from '@/theme';

/** Plans tab: one big-title screen with every trip's plan, day by day. */
export default function PlansStack() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={stackOptions(colors, { largeTitle: true })}>
      <Stack.Screen name="index" options={{ title: 'Plans' }} />
    </Stack>
  );
}
