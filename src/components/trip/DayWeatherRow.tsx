import { Cloud } from 'lucide-react-native';
import { View } from 'react-native';

import { Icon, type SFSymbol } from '@/components/Icon';
import { AppText } from '@/components/ui';
import { isWetDay, type DayWeather } from '@/services/weather';
import { useTheme } from '@/theme';

/**
 * WEATHER FOR ONE PLAN DAY: icon, high and low, and the chance of rain.
 * On a wet day it also says what to do: swap in a backup if one is ready,
 * or think about adding one for outdoor plans.
 */
export function DayWeatherRow({ weather, outdoorWithoutBackup, backupsReady }: { weather: DayWeather; outdoorWithoutBackup: number; backupsReady: number }) {
  const { colors, spacing, radius } = useTheme();
  const wet = isWetDay(weather);
  const tint = wet ? '#1D64D8' : weather.kind === 'clear' ? '#C27803' : colors.textMuted;
  const advice = !wet
    ? undefined
    : backupsReady > 0
      ? `${weather.kind === 'snow' ? 'Snow' : 'Rain'} likely. You have ${backupsReady === 1 ? 'a backup' : `${backupsReady} backups`} ready below.`
      : outdoorWithoutBackup > 0
        ? `${weather.kind === 'snow' ? 'Snow' : 'Rain'} likely. Think about a backup for ${outdoorWithoutBackup === 1 ? 'your outdoor plan' : `${outdoorWithoutBackup} outdoor plans`}.`
        : `${weather.kind === 'snow' ? 'Snow' : 'Rain'} likely. Bring a jacket.`;

  return (
    <View
      accessible
      accessibilityLabel={`Forecast: ${weather.label}, high ${weather.highF}, low ${weather.lowF}, ${weather.wetChance} percent chance of rain or snow.${advice ? ` ${advice}` : ''}`}
      style={{
        gap: spacing.xs,
        padding: spacing.sm,
        borderRadius: radius.md,
        backgroundColor: wet ? 'rgba(29,100,216,0.10)' : colors.surfaceMuted,
      }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
        <Icon sf={weather.symbol as SFSymbol} fallback={Cloud} size={18} color={tint} />
        <AppText variant="label">
          {weather.highF}° / {weather.lowF}°
        </AppText>
        <AppText variant="small" tone="muted" style={{ flex: 1 }} numberOfLines={1}>
          {weather.label}
          {weather.wetChance > 0 ? `, ${weather.wetChance}% chance of ${weather.kind === 'snow' ? 'snow' : 'rain'}` : ''}
        </AppText>
      </View>
      {advice ? <AppText variant="small">{advice}</AppText> : null}
    </View>
  );
}
