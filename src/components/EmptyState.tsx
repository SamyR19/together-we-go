import type { ReactNode } from 'react';
import { View } from 'react-native';

import { IconTile } from '@/components/IconTile';
import { AppText } from '@/components/ui';
import type { IconSpec } from '@/domain/categories';
import { useTheme } from '@/theme';

/** What a screen shows when there's nothing in it yet. Always says what to do next. */
export function EmptyState({ icon, title, body, action }: { icon: IconSpec; title: string; body: string; action?: ReactNode }) {
  const { spacing } = useTheme();
  return (
    <View style={{ alignItems: 'center', paddingVertical: spacing.xl, gap: spacing.sm }}>
      <View style={{ marginBottom: spacing.sm }}>
        <IconTile {...icon} size={72} />
      </View>
      <AppText variant="heading" style={{ textAlign: 'center' }}>
        {title}
      </AppText>
      <AppText tone="muted" style={{ textAlign: 'center' }}>
        {body}
      </AppText>
      {action ? <View style={{ marginTop: spacing.sm, alignSelf: 'stretch' }}>{action}</View> : null}
    </View>
  );
}
