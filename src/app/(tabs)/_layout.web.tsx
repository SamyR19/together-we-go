import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { Luggage, Map, UserRound } from 'lucide-react-native';

import { useStore } from '@/data/store';
import { useTheme } from '@/theme';

/**
 * WEB ONLY: phones use the native glass tab bar (see _layout.tsx).
 * The web has no native tab bar, so we draw a simple one at the bottom.
 */
export default function WebTabsLayout() {
  const { state, ready } = useStore();
  const { colors } = useTheme();
  if (!ready) return null;
  if (!state.onboarded) return <Redirect href="/onboarding" />;
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: { backgroundColor: colors.surface, borderTopColor: colors.border },
      }}>
      <Tabs.Screen name="(trips)" options={{ title: 'Trips', tabBarIcon: ({ color }) => <Luggage color={color} size={24} /> }} />
      <Tabs.Screen name="map" options={{ title: 'Map', tabBarIcon: ({ color }) => <Map color={color} size={24} /> }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile', tabBarIcon: ({ color }) => <UserRound color={color} size={24} /> }} />
    </Tabs>
  );
}
