import { Platform } from 'react-native';

import { HAS_LIQUID_GLASS } from '@/components/glass/glassSupport';
import type { ColorTokens } from '@/theme';

/**
 * How every header in the app looks.
 * - iOS 26+: the system's Liquid Glass header. Content scrolls under it.
 * - Older iPhones: a frosted header.
 * - Android/web: a plain solid header.
 */
export function stackOptions(colors: ColorTokens, opts: { largeTitle?: boolean } = {}) {
  const ios = Platform.OS === 'ios';
  return {
    headerBackButtonDisplayMode: 'minimal' as const,
    headerShadowVisible: false,
    headerLargeTitle: ios && !!opts.largeTitle,
    headerLargeTitleShadowVisible: false,
    headerTransparent: ios,
    headerBlurEffect: ios && !HAS_LIQUID_GLASS ? ('systemChromeMaterial' as const) : undefined,
    headerStyle: ios ? undefined : { backgroundColor: colors.background },
    headerLargeStyle: ios ? { backgroundColor: 'transparent' } : undefined,
    headerTitleStyle: { color: colors.text },
    headerLargeTitleStyle: { color: colors.text },
    headerTintColor: colors.primary,
    contentStyle: { backgroundColor: colors.background },
  };
}

/**
 * A pop-up card that slides up from the bottom. Tall ones use the system
 * "modal" card: on iOS 26 a full-height formSheet hid the top of the screen
 * (title and close button). Short ones (Join) set formSheet + a height.
 */
export function sheetOptions(colors: ColorTokens) {
  return {
    presentation: 'modal' as const,
    sheetGrabberVisible: true,
    sheetCornerRadius: 32,
    headerShown: false,
    contentStyle: { backgroundColor: colors.background },
  };
}
