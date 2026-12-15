import { Redirect } from 'expo-router';
import { NativeTabs } from 'expo-router/native-tabs';
import { ActivityIndicator, View } from 'react-native';

import { ProfileSetupGate } from '@/components/ProfileSetupGate';
import { useStore } from '@/data/store';
import { useTheme } from '@/theme';

/**
 * The tab bar is the PHONE'S OWN tab bar (UITabBar on iPhone), not a copy.
 * On iOS 26 that means real Liquid Glass: it bends the content under it,
 * the selected tab "drips" between icons when you switch, and the bar
 * shrinks to a small pill when you scroll down. On Android it's the
 * standard Material bar. (The web version is in _layout.web.tsx.)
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
    <>
    <ProfileSetupGate />
    <NativeTabs minimizeBehavior="onScrollDown" tintColor="#1D64D8">
      <NativeTabs.Trigger name="(trips)">
        <NativeTabs.Trigger.Icon sf={{ default: 'suitcase', selected: 'suitcase.fill' }} md="luggage" />
        <NativeTabs.Trigger.Label>Trips</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="plans">
        <NativeTabs.Trigger.Icon sf={{ default: 'calendar', selected: 'calendar' }} md="calendar_month" />
        <NativeTabs.Trigger.Label>Plans</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="profile">
        <NativeTabs.Trigger.Icon sf={{ default: 'person.crop.circle', selected: 'person.crop.circle.fill' }} md="person" />
        <NativeTabs.Trigger.Label>Profile</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
    </>
  );
}
