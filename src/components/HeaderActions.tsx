import { Stack } from 'expo-router';
import type { LucideIcon } from 'lucide-react-native';
import { Platform, Pressable, View } from 'react-native';

import { Icon, type SFSymbol } from '@/components/Icon';
import { useTheme } from '@/theme';

export type HeaderAction = { sf: SFSymbol; fallback: LucideIcon; label: string; onPress: () => void; prominent?: boolean };

/**
 * Buttons in the top-right of the header.
 * - iPhone: real system toolbar buttons (Liquid Glass on iOS 26).
 * - Android and web: simple round icon buttons.
 * Every button needs a spoken label because it has no visible words.
 */
export function HeaderActions({ actions }: { actions: HeaderAction[] }) {
  const { colors } = useTheme();
  if (Platform.OS === 'ios') {
    return (
      <Stack.Toolbar placement="right">
        {actions.map((a) => (
          <Stack.Toolbar.Button key={a.label} icon={a.sf} accessibilityLabel={a.label} onPress={a.onPress} variant={a.prominent ? 'prominent' : 'plain'} />
        ))}
      </Stack.Toolbar>
    );
  }
  return (
    <Stack.Screen
      options={{
        headerRight: () => (
          <View style={{ flexDirection: 'row', gap: 4 }}>
            {actions.map((a) => (
              <Pressable
                key={a.label}
                accessibilityRole="button"
                accessibilityLabel={a.label}
                onPress={a.onPress}
                hitSlop={6}
                style={({ pressed }) => ({
                  width: 44,
                  height: 44,
                  borderRadius: 22,
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: a.prominent ? colors.primary : pressed ? colors.surfaceMuted : 'transparent',
                })}>
                <Icon sf={a.sf} fallback={a.fallback} size={22} color={a.prominent ? colors.onPrimary : colors.primary} />
              </Pressable>
            ))}
          </View>
        ),
      }}
    />
  );
}
