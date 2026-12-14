import { Redirect } from 'expo-router';
import { Tabs } from 'expo-router/js-tabs';
import { ActivityIndicator, View } from 'react-native';

import { GlassTabBar } from '@/components/glass/GlassTabBar';
import { useStore } from '@/data/store';
import { useTheme } from '@/theme';

/**
 * The three tabs. We draw our own floating Liquid Glass tab bar
 * (see GlassTabBar) so it matches our design: icons in a glass pill,
 * a + button, and your avatar in its own glass bubble.
 */
export default function TabsLayout() {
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
      <Tabs.Screen name="map" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
