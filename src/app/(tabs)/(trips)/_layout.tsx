import { Stack } from 'expo-router';

import { stackOptions } from '@/navigation/stackOptions';
import { useTheme } from '@/theme';

/** Trips tab: the list, then each trip and its tools, with the tab bar still showing. */
export default function TripsStack() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={stackOptions(colors)}>
      <Stack.Screen name="index" options={{ headerShown: false, title: 'Trips' }} />
      <Stack.Screen name="trip/[id]/index" options={{ title: '' }} />
      <Stack.Screen name="trip/[id]/group-fit" options={{ title: 'Group Fit' }} />
      <Stack.Screen name="trip/[id]/ideas" options={{ ...stackOptions(colors, { largeTitle: true }), title: 'Ideas' }} />
      <Stack.Screen name="trip/[id]/plan" options={{ ...stackOptions(colors, { largeTitle: true }), title: 'Plan' }} />
      <Stack.Screen name="trip/[id]/wallet" options={{ ...stackOptions(colors, { largeTitle: true }), title: 'Wallet' }} />
      <Stack.Screen name="trip/[id]/people" options={{ ...stackOptions(colors, { largeTitle: true }), title: 'People' }} />
      <Stack.Screen name="trip/[id]/recap" options={{ ...stackOptions(colors, { largeTitle: true }), title: 'Recap' }} />
    </Stack>
  );
}
