import { CircleAlert } from 'lucide-react-native';
import { useId, useState } from 'react';
import { TextInput, View, type TextInputProps } from 'react-native';

import { maxFontScale, useTheme } from '@/theme';

import { AppText } from './AppText';

export type TextFieldProps = Omit<TextInputProps, 'style'> & {
  /** Always-visible label above the box. Never rely on placeholder alone. */
  label: string;
  /** Extra tip under the box, like "Up to 80 characters". */
  helperText?: string;
  /** Shows a red message WITH an icon and words (never color alone). */
  errorText?: string;
};

/**
 * A labeled text box.
 *
 * Accessibility built in:
 * - The label is always shown (placeholder text disappears when you
 *   type, so it can't be the only label).
 * - The screen reader reads the label, then the error or helper text.
 * - Errors show an icon + words, not just a red border.
 * - The outline gets thicker and changes color when focused, so it's
 *   clear where you're typing.
 */
export function TextField({
  label,
  helperText,
  errorText,
  onFocus,
  onBlur,
  editable = true,
  ...rest
}: TextFieldProps) {
  const { colors, radius, spacing, typography, minTapTarget } = useTheme();
  const [focused, setFocused] = useState(false);
  const id = useId();
  const hasError = Boolean(errorText);

  const borderColor = hasError ? colors.danger : focused ? colors.focusRing : colors.borderStrong;

  return (
    <View style={{ gap: spacing.xs }}>
      <AppText variant="label" nativeID={`${id}-label`}>
        {label}
      </AppText>
      <TextInput
        accessibilityLabel={label}
        accessibilityLabelledBy={`${id}-label`}
        accessibilityHint={errorText ?? helperText}
        accessibilityState={{ disabled: !editable }}
        aria-invalid={hasError}
        editable={editable}
        maxFontSizeMultiplier={maxFontScale}
        placeholderTextColor={colors.textMuted}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        style={[
          typography.body,
          {
            minHeight: minTapTarget,
            borderWidth: focused || hasError ? 2 : 1.5,
            borderColor,
            borderRadius: radius.md,
            paddingHorizontal: spacing.md,
            paddingVertical: spacing.sm,
            color: colors.text,
            backgroundColor: editable ? colors.surface : colors.surfaceMuted,
          },
        ]}
        {...rest}
      />
      {hasError ? (
        <View
          style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.xs }}
          accessibilityLiveRegion="polite">
          <CircleAlert size={16} color={colors.danger} accessibilityElementsHidden />
          <AppText variant="caption" tone="danger">
            {errorText}
          </AppText>
        </View>
      ) : helperText ? (
        <AppText variant="caption" tone="muted">
          {helperText}
        </AppText>
      ) : null}
    </View>
  );
}
