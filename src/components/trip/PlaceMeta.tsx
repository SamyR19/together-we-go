import { Clock } from 'lucide-react-native';
import { View } from 'react-native';

import { Icon } from '@/components/Icon';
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
  const pill = { backgroundColor: colors.surfaceMuted, borderRadius: radius.pill, paddingHorizontal: spacing.sm, paddingVertical: 2 };
  return (
    <View style={{ gap: spacing.xs }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs }}>
        <View style={[pill, { flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
          <Icon sf={cat.sf} fallback={cat.lucide} size={12} color={cat.color} />
          <AppText variant="caption">{cat.label}</AppText>
        </View>
        <View style={pill}>
          <AppText variant="caption">{place.costPerPerson === 0 ? 'Free' : `${formatMoney(place.costPerPerson)} / person`}</AppText>
        </View>
        <View style={[pill, { flexDirection: 'row', alignItems: 'center', gap: 4 }]}>
          <Icon sf="clock" fallback={Clock} size={12} color={colors.textMuted} />
          <AppText variant="caption">{hours}</AppText>
        </View>
      </View>
      <AppText variant="caption" tone="muted">
        {SOURCE_LABELS[place.sourceType]}
        {submittedByName ? ` · added by ${submittedByName}` : ''}
      </AppText>
    </View>
  );
}
