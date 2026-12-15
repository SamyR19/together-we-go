import { WifiOff } from 'lucide-react-native';
import { useEffect, useRef } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Glass } from '@/components/glass/Glass';
import { Icon } from '@/components/Icon';
import { AppText } from '@/components/ui';
import { useStore } from '@/data/store';
import { agoText } from '@/services/time';
import { useTheme } from '@/theme';

/**
 * "Offline: view only" pill at the top of every screen. Trips, plans,
 * chat, and photos you've already seen still show from the phone's copy.
 * Changes need the internet, so we pause them and say so plainly.
 * When the connection comes back, we download the latest.
 */
export function OfflineBanner() {
  const { refresh, offline, lastSyncedAt } = useStore();
  const { colors, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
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
          accessibilityLabel={`You're offline. Showing what's saved on this phone${lastSyncedAt ? `, updated ${agoText(lastSyncedAt)}` : ''}. Changes are paused until you're back online.`}
          style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.lg, paddingVertical: 6, minHeight: 36 }}>
          <Icon sf="wifi.slash" fallback={WifiOff} size={14} color={colors.danger} />
          <View>
            <AppText variant="label">Offline: view only</AppText>
            {lastSyncedAt ? (
              <AppText variant="caption" tone="muted">
                Saved on this phone {agoText(lastSyncedAt)}
              </AppText>
            ) : null}
          </View>
        </View>
      </Glass>
    </View>
  );
}
