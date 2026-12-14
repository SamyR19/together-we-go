import { Lock } from 'lucide-react-native';
import { View } from 'react-native';

import { Icon } from '@/components/Icon';
import { IconTile } from '@/components/IconTile';
import { AppText, Card, StatusBadge } from '@/components/ui';
import { PLACE_CATEGORIES } from '@/domain/categories';
import type { PlaceCategory } from '@/domain/types';
import type { GroupSnapshot as Snapshot } from '@/services/groupFit';
import { useTheme } from '@/theme';

/** The group summary. Shows totals and ranges only, never one person's answers. */
export function GroupSnapshot({ snap }: { snap: Snapshot }) {
  const { colors, spacing, radius } = useTheme();
  const interests = (Object.entries(snap.interestCounts) as [PlaceCategory, number][]).sort((a, b) => b[1] - a[1]);
  const max = Math.max(1, ...interests.map(([, n]) => n));

  return (
    <Card>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <AppText variant="heading">Group Snapshot</AppText>
        <StatusBadge status={snap.responses === snap.memberCount ? 'confirmed' : 'needsVote'} label={`${snap.responses} of ${snap.memberCount} answered`} />
      </View>
      {snap.headlines.map((h) => (
        <View key={h} style={{ flexDirection: 'row', gap: spacing.sm }}>
          <AppText importantForAccessibility="no">•</AppText>
          <AppText style={{ flex: 1 }}>{h}</AppText>
        </View>
      ))}

      {interests.length > 0 ? (
        <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
          <AppText variant="label">What the group likes</AppText>
          {interests.map(([cat, n]) => (
            <View key={cat} accessible accessibilityLabel={`${PLACE_CATEGORIES[cat].label}: ${n} of ${snap.responses} people`} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                  <IconTile {...PLACE_CATEGORIES[cat]} size={24} />
                  <AppText variant="small">{PLACE_CATEGORIES[cat].label}</AppText>
                </View>
                <AppText variant="small" tone="muted">
                  {n} of {snap.responses}
                </AppText>
              </View>
              <View style={{ height: 10, borderRadius: radius.pill, backgroundColor: colors.surfaceMuted }}>
                <View style={{ width: `${(n / max) * 100}%`, height: 10, borderRadius: radius.pill, backgroundColor: colors.primary }} />
              </View>
            </View>
          ))}
        </View>
      ) : null}

      <View style={{ flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm }}>
        <Icon sf="lock.fill" fallback={Lock} size={13} color={colors.textMuted} />
        <AppText variant="caption" tone="muted" style={{ flex: 1 }}>
          Nobody can see your exact budget or your &quot;no&quot; list. The group only sees combined results.
        </AppText>
      </View>
    </Card>
  );
}
