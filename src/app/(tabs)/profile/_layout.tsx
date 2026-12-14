import { Stack } from 'expo-router';

import { stackOptions } from '@/navigation/stackOptions';
import { useTheme } from '@/theme';

export default function ProfileStack() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ ...stackOptions(colors), headerShown: false }}>
      <Stack.Screen name="index" options={{ title: 'Profile' }} />
    </Stack>
  );
}
