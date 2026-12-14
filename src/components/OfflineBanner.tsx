import { useNetworkState } from 'expo-network';
import { WifiOff } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '@/components/glass/Glass';
import { Icon } from '@/components/Icon';
import { AppText } from '@/components/ui';
import { useStore } from '@/data/store';
import { isOffline } from '@/services/errors';
import { useTheme } from '@/theme';

/**
 * "You're offline" pill at the top of every screen. The app needs the
 * internet to save, so we say so plainly instead of failing quietly.
 * When the connection comes back, we download the latest.
 */
export function OfflineBanner() {
  const net = useNetworkState();
  const { refresh } = useStore();
  const { colors, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const offline = isOffline(net);
  const was = useRef(offline);

  useEffect(() => {
    if (was.current && !offline) void refresh();
    was.current = offline;
  }, [offline, refresh]);

  if (!offline) return null;
  return (
    <View pointerEvents="none" style={{ position: 'absolute', top: insets.top + 4, left: 0, right: 0, alignItems: 'center' }}>
      <Glass style={{ borderRadius: radius.pill }}>
        <View
          accessible
          accessibilityRole="alert"
          accessibilityLiveRegion="assertive"
          accessibilityLabel="You're offline. Changes won't save until you're back online."
          style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, minHeight: 36 }}>
          <Icon sf="wifi.slash" fallback={WifiOff} size={14} color={colors.danger} />
          <AppText variant="label">You&apos;re offline. Changes won&apos;t save.</AppText>
        </View>
      </Glass>
    </View>
  );
}
