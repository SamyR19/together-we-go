import { DatePicker, Host } from '@expo/ui/swift-ui';
import { datePickerStyle, labelsHidden } from '@expo/ui/swift-ui/modifiers';
import { View } from 'react-native';

import { AppText } from '@/components/ui';
import { useTheme } from '@/theme';

import { toDateString, toLocalDate } from './dateString';

/**
 * iPhone: Apple's own date picker (the small date pill that opens a
 * calendar). No typing, so the date is always valid.
 */
export function DateField({ label, value, onChange, min, errorText }: { label: string; value: string; onChange: (value: string) => void; min?: string; errorText?: string }) {
  const { spacing } = useTheme();
  return (
    <View style={{ gap: spacing.xs }}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          minHeight: 48,
          gap: spacing.md,
        }}>
        <AppText variant="bodyStrong">{label}</AppText>
        <Host matchContents>
          <DatePicker
            title={label}
            selection={toLocalDate(value)}
            range={min ? { start: toLocalDate(min) } : undefined}
            displayedComponents={['date']}
            onDateChange={(d) => onChange(toDateString(d))}
            modifiers={[datePickerStyle('compact'), labelsHidden()]}
          />
        </Host>
      </View>
      {errorText ? (
        <AppText variant="small" tone="danger" accessibilityRole="alert">
          {errorText}
        </AppText>
      ) : null}
    </View>
  );
}
