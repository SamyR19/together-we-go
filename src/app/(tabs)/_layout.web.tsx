import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { ActivityIndicator, View } from 'react-native';

import { GlassTabBar } from '@/components/glass/GlassTabBar';
import { useStore } from '@/data/store';
import { useTheme } from '@/theme';

/**
 * WEB ONLY. Phones use the system tab bar (see _layout.tsx). The web has
 * no system tab bar, so we draw our own floating glass-style bar
 * (GlassTabBar): icons in a pill,
 * a + button, and your avatar in its own glass bubble.
 */
export default function WebTabsLayout() {
  const { state, ready } = useStore();
  const { colors } = useTheme();
  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
        <ActivityIndicator accessibilityLabel="Loading" />
      </View>
    );
  }
  if (!state.onboarded) return <Redirect href="/onboarding" />;

  return (
    <Tabs tabBar={(props) => <GlassTabBar {...props} />} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: colors.background } }}>
      <Tabs.Screen name="(trips)" />
      <Tabs.Screen name="plans" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
