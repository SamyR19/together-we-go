import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Briefcase, Map, Plus, UserRound, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui';
import { useTheme } from '@/theme';

const ICONS: Record<string, { icon: LucideIcon; label: string }> = {
  index: { icon: Briefcase, label: 'Trips' },
  map: { icon: Map, label: 'Map' },
  add: { icon: Plus, label: 'New trip' },
  profile: { icon: UserRound, label: 'Profile' },
};

/**
 * A floating, frosted-glass pill tab bar.
 * Each tab is 56 points tall and has a word under the icon, so it
 * doesn't rely on icons alone.
 */
export function FloatingTabBar({ state, emitter, navigateToTab }: BottomTabBarProps) {
  const { colors, radius, scheme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{ position: 'absolute', left: 16, right: 16, bottom: Math.max(insets.bottom, 12) }}
      accessibilityRole="tablist">
      <View
        style={{
          borderRadius: radius.pill,
          overflow: 'hidden',
          borderWidth: 1,
          borderColor: colors.border,
          shadowColor: '#0B2A52',
          shadowOpacity: 0.12,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 6 },
          elevation: 8,
        }}>
        <BlurView intensity={60} tint={scheme === 'dark' ? 'dark' : 'light'} style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.surface, opacity: 0.82 }]} />
        <View style={{ flexDirection: 'row', paddingVertical: 6, paddingHorizontal: 8 }}>
          {state.routes.map((route, index) => {
            const meta = ICONS[route.name];
            if (!meta) return null;
            const focused = state.index === index;
            const Icon = meta.icon;
            const isAdd = route.name === 'add';
            const color = isAdd ? colors.onPrimary : focused ? colors.primary : colors.textMuted;
            return (
              <Pressable
                key={route.key}
                accessibilityRole="tab"
                accessibilityState={{ selected: focused }}
                accessibilityLabel={meta.label}
                onPress={() => {
                  void Haptics.selectionAsync();
                  if (isAdd) {
                    router.push('/new-trip');
                    return;
                  }
                  const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
                  if (!focused && !event.defaultPrevented) navigateToTab(route.key);
                }}
                style={{ flex: 1, alignItems: 'center', justifyContent: 'center', minHeight: 56 }}>
                {isAdd ? (
                  <View
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 24,
                      backgroundColor: colors.primary,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Icon size={26} color={color} strokeWidth={2.5} />
                  </View>
                ) : (
                  <>
                    <Icon size={24} color={color} strokeWidth={focused ? 2.5 : 2} />
                    <AppText variant="caption" style={{ color, marginTop: 2 }} maxFontSizeMultiplier={1.3}>
                      {meta.label}
                    </AppText>
                  </>
                )}
              </Pressable>
            );
          })}
        </View>
      </View>
    </View>
  );
}

/** Space to leave at the bottom of tab screens so content isn't hidden behind the bar. */
export const TAB_BAR_SPACE = 110;
