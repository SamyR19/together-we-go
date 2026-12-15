import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { CalendarDays, Luggage, Plus, type LucideIcon } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { Icon, type SFSymbol } from '@/components/Icon';
import { useStore } from '@/data/store';
import { useTheme } from '@/theme';

import { Glass, GlassGroup } from './Glass';
import { BRAND_BLUE } from './GlassButton';

/** Room to leave at the bottom of scrolling screens so the bar never covers content. */
export const TAB_BAR_SPACE = 120;

const TABS: Record<string, { sf: SFSymbol; sfOn: SFSymbol; fallback: LucideIcon; label: string }> = {
  '(trips)': { sf: 'suitcase', sfOn: 'suitcase.fill', fallback: Luggage, label: 'Trips' },
  plans: { sf: 'calendar', sfOn: 'calendar', fallback: CalendarDays, label: 'Plans' },
};

/**
 * The floating tab bar: a Liquid Glass pill (Trips, Plans, +) and a glass
 * bubble with your avatar (Profile). On iOS 26 the two pieces are real
 * glass and melt together when they get close.
 *
 * Icons have no words under them, so each one has a spoken label and a
 * "selected" state for screen readers.
 */
export function GlassTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { colors, spacing } = useTheme();
  const { state: app } = useStore();
  const insets = useSafeAreaInsets();
  const me = app.people[app.meId];

  const press = (key: string, name: string, focused: boolean) => {
    void Haptics.selectionAsync();
    const event = emitter.emit({ type: 'tabPress', target: key, canPreventDefault: true });
    if (!focused && !event.defaultPrevented) navigateToTab(key);
    void name;
  };

  const profileRoute = state.routes.find((r) => r.name === 'profile');
  const profileFocused = profileRoute ? state.routes[state.index]?.key === profileRoute.key : false;

  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: Math.max(insets.bottom - 6, spacing.md) }}>
      <GlassGroup spacing={18} style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: spacing.md, paddingHorizontal: spacing.xl }}>
        <Glass interactive style={{ borderRadius: 32, flex: 1, maxWidth: 260 }}>
          <View accessibilityRole="tablist" style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', height: 64, paddingHorizontal: spacing.sm }}>
            {state.routes.map((route, index) => {
              const tab = TABS[route.name];
              if (!tab) return null;
              const focused = state.index === index;
              return (
                <Pressable
                  key={route.key}
                  accessibilityRole="tab"
                  accessibilityLabel={tab.label}
                  accessibilityState={{ selected: focused }}
                  onPress={() => press(route.key, route.name, focused)}
                  style={{ width: 56, height: 52, alignItems: 'center', justifyContent: 'center', borderRadius: 26, backgroundColor: focused ? colors.surfaceMuted : 'transparent' }}>
                  <Icon sf={focused ? tab.sfOn : tab.sf} fallback={tab.fallback} size={24} color={focused ? BRAND_BLUE : colors.text} />
                </Pressable>
              );
            })}
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="New trip"
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                router.push('/new-trip');
              }}
              style={{ width: 56, height: 52, alignItems: 'center', justifyContent: 'center' }}>
              <Icon sf="plus" fallback={Plus} size={26} color={colors.text} />
            </Pressable>
          </View>
        </Glass>
        {profileRoute ? (
          <Glass interactive style={{ width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center' }}>
            <Pressable
              accessibilityRole="tab"
              accessibilityLabel="Profile"
              accessibilityState={{ selected: profileFocused }}
              onPress={() => press(profileRoute.key, 'profile', profileFocused)}
              style={{ width: 64, height: 64, alignItems: 'center', justifyContent: 'center' }}>
              <View style={{ borderRadius: 24, borderWidth: 2.5, borderColor: profileFocused ? BRAND_BLUE : 'transparent', padding: 1 }}>
                {me ? <Avatar person={me} size={40} /> : null}
              </View>
            </Pressable>
          </Glass>
        ) : null}
      </GlassGroup>
    </View>
  );
}
