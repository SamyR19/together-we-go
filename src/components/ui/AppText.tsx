import { Text, type TextProps } from 'react-native';

import { maxFontScale, useTheme, type TypographyVariant } from '@/theme';

type Tone = 'default' | 'muted' | 'primary' | 'danger' | 'onPrimary';

export type AppTextProps = TextProps & {
  /** Which text style to use. Default: "body". */
  variant?: TypographyVariant;
  /** Which color to use. Default: "default". */
  tone?: Tone;
};

const HEADING_VARIANTS: TypographyVariant[] = ['display', 'title', 'heading'];

/**
 * Use this instead of React Native's <Text>.
 *
 * Accessibility built in:
 * - Text grows with the phone's font size setting (up to 2x).
 * - Big titles are marked as "header", so screen reader users can
 *   jump from heading to heading, like a table of contents.
 */
export function AppText({
  variant = 'body',
  tone = 'default',
  style,
  accessibilityRole,
  ...rest
}: AppTextProps) {
  const { colors, typography } = useTheme();
  const color = {
    default: colors.text,
    muted: colors.textMuted,
    primary: colors.primary,
    danger: colors.danger,
    onPrimary: colors.onPrimary,
  }[tone];

  return (
    <Text
      maxFontSizeMultiplier={maxFontScale}
      accessibilityRole={
        accessibilityRole ?? (HEADING_VARIANTS.includes(variant) ? 'header' : undefined)
      }
      style={[typography[variant], { color }, style]}
      {...rest}
    />
  );
}
