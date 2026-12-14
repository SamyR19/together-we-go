/**
 * Design tokens: the ONE place where our colors, sizes, and spacing live.
 *
 * Rule: components never type a raw color like "#0B6E69". They ask the
 * theme for `colors.primary`. That way, if we change the brand color,
 * we change it here once and the whole app updates.
 *
 * Every text color below is checked by a test (src/theme/__tests__)
 * to make sure it has at least a 4.5 : 1 contrast ratio against the
 * background it sits on. That's the WCAG AA rule for normal text.
 */

export type StatusKind =
  | 'confirmed'
  | 'flexible'
  | 'backup'
  | 'completed'
  | 'needsVote'
  | 'conflict';

export type ColorTokens = {
  /** Main screen background */
  background: string;
  /** Cards, sheets, inputs */
  surface: string;
  /** Quiet grouped areas, pressed states */
  surfaceMuted: string;
  /** Main text */
  text: string;
  /** Less important text (still passes 4.5:1) */
  textMuted: string;
  /** Thin decorative lines (not used to show meaning) */
  border: string;
  /** Input and control outlines (passes 3:1 against surface) */
  borderStrong: string;
  /** Brand color for main actions */
  primary: string;
  /** Text/icons drawn ON the primary color */
  onPrimary: string;
  /** Pressed version of primary */
  primaryPressed: string;
  /** Second brand color for highlights */
  accent: string;
  onAccent: string;
  /** Errors and destructive actions */
  danger: string;
  onDanger: string;
  dangerSoft: string;
  /** The ring shown around the focused control (keyboard / switch users) */
  focusRing: string;
  /** Status colors: `fg` is text/icon color, `bg` is the soft fill behind it */
  status: Record<StatusKind, { fg: string; bg: string }>;
  /** Top-to-bottom sky gradient for hero areas (decoration only, never behind small text) */
  sky: [string, string, string];
};

export const lightColors: ColorTokens = {
  background: '#F2F2F7',
  surface: '#FFFFFF',
  surfaceMuted: '#E9E9EF',
  text: '#0B0B0F',
  textMuted: '#4A4A55',
  border: '#DCDCE2',
  borderStrong: '#7C7C86',
  primary: '#1D64D8',
  onPrimary: '#FFFFFF',
  primaryPressed: '#164FAD',
  accent: '#C2410C',
  onAccent: '#FFFFFF',
  danger: '#C0262D',
  onDanger: '#FFFFFF',
  dangerSoft: '#FDECEC',
  focusRing: '#6D3FD1',
  status: {
    confirmed: { fg: '#1A6B33', bg: '#E3F4E8' },
    flexible: { fg: '#1D57AF', bg: '#E5EEFB' },
    backup: { fg: '#7D4A00', bg: '#FDF1DC' },
    completed: { fg: '#4B5563', bg: '#ECEEF1' },
    needsVote: { fg: '#6B3FA0', bg: '#F1EAFB' },
    conflict: { fg: '#A3211A', bg: '#FDECEA' },
  },
  sky: ['#3E95F2', '#8CC8FF', '#F2F2F7'],
};

export const darkColors: ColorTokens = {
  background: '#000000',
  surface: '#1C1C1E',
  surfaceMuted: '#2C2C2E',
  text: '#FFFFFF',
  textMuted: '#B4B4BC',
  border: '#38383A',
  borderStrong: '#8E8E96',
  primary: '#7DBEFF',
  onPrimary: '#06213F',
  primaryPressed: '#A8D3FF',
  accent: '#FF9466',
  onAccent: '#2B0E00',
  danger: '#FF8A80',
  onDanger: '#3A0905',
  dangerSoft: '#3A1A18',
  focusRing: '#C3A8FF',
  status: {
    confirmed: { fg: '#8FE0A6', bg: '#183524' },
    flexible: { fg: '#9DC2FF', bg: '#18273F' },
    backup: { fg: '#FFCF7A', bg: '#3A2A0E' },
    completed: { fg: '#C3CAD3', bg: '#2A3038' },
    needsVote: { fg: '#D4B8FF', bg: '#2C2140' },
    conflict: { fg: '#FFA39B', bg: '#3D1916' },
  },
  sky: ['#0B2A52', '#0F2E57', '#000000'],
};

/** Spacing on a 4-point grid. Use these instead of random numbers. */
export const spacing = {
  xxs: 2,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
  xxxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 14,
  lg: 20,
  xl: 28,
  pill: 999,
} as const;

/**
 * Smallest tap area for anything you can press.
 * Apple says 44 points, Android says 48. We use 48 so both are happy.
 */
export const minTapTarget = 48;

/**
 * Text styles. Sizes are in points and grow with the phone's
 * "Larger Text" setting automatically (we never turn that off).
 */
export const typography = {
  display: { fontSize: 32, lineHeight: 40, fontWeight: '700' },
  title: { fontSize: 26, lineHeight: 32, fontWeight: '700' },
  heading: { fontSize: 20, lineHeight: 26, fontWeight: '600' },
  body: { fontSize: 17, lineHeight: 24, fontWeight: '400' },
  bodyStrong: { fontSize: 17, lineHeight: 24, fontWeight: '600' },
  small: { fontSize: 15, lineHeight: 21, fontWeight: '400' },
  label: { fontSize: 15, lineHeight: 20, fontWeight: '600' },
  caption: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
} as const;

export type TypographyVariant = keyof typeof typography;

/**
 * Animation timing (milliseconds). From docs/06-design-research.md:
 * most motion should be 200-350 ms. Anything longer feels slow.
 */
export const motion = {
  fast: 150,
  base: 250,
  slow: 350,
  /** Spring for things you drag or press */
  spring: { damping: 18, stiffness: 220, mass: 1 },
} as const;

/**
 * Text can grow up to 2x before we start limiting it. This only stops
 * layouts from breaking at the very largest sizes; it never blocks
 * bigger text completely.
 */
export const maxFontScale = 2;
