import { View } from 'react-native';

import { AppText } from '@/components/ui';
import { PLACE_CATEGORIES, SOURCE_LABELS } from '@/domain/categories';
import type { Place } from '@/domain/types';
import { formatMoney } from '@/services/expenses';
import { useTheme } from '@/theme';

/** Small facts line: category, price, time, and where the idea came from. */
export function PlaceMeta({ place, submittedByName }: { place: Place; submittedByName?: string }) {
  const { colors, spacing, radius } = useTheme();
  const cat = PLACE_CATEGORIES[place.category];
  const hours = place.durationMin >= 60 ? `${Math.round((place.durationMin / 60) * 10) / 10} hr` : `${place.durationMin} min`;
  return (
    <View style={{ gap: spacing.xs }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        {[`${cat.emoji} ${cat.label}`, place.costPerPerson === 0 ? 'Free' : `${formatMoney(place.costPerPerson)} / person`, `⏱ ${hours}`].map((t) => (
          <View key={t} style={{ backgroundColor: colors.surfaceMuted, borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 2 }}>
            <AppText variant="caption">{t}</AppText>
          </View>
        ))}
      </View>
      <AppText variant="caption" tone="muted">
        {SOURCE_LABELS[place.sourceType]}
        {submittedByName ? ` · added by ${submittedByName}` : ''}
      </AppText>
    </View>
  );
}
