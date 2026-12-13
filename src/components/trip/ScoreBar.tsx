import { View } from 'react-native';

import { AppText } from '@/components/ui';
import { useTheme } from '@/theme';

/** A bar showing a 0-100 fit score, with the number written out too. */
export function ScoreBar({ score }: { score: number }) {
  const { colors, radius, spacing } = useTheme();
  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel="Fit score"
      accessibilityValue={{ min: 0, max: 100, now: score, text: `${score} out of 100` }}
      style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
      <View style={{ flex: 1, height: 12, borderRadius: radius.pill, backgroundColor: colors.surfaceMuted, overflow: 'hidden' }}>
        <View style={{ width: `${score}%`, height: 12, borderRadius: radius.pill, backgroundColor: colors.primary }} />
      </View>
      <AppText variant="label" style={{ minWidth: 64, textAlign: 'right' }}>
        {score} / 100
      </AppText>
    </View>
  );
}
