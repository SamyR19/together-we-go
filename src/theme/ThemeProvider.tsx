import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import {
  darkColors,
  lightColors,
  minTapTarget,
  motion,
  radius,
  spacing,
  typography,
  type ColorTokens,
} from './tokens';

export type Theme = {
  scheme: 'light' | 'dark';
  colors: ColorTokens;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  motion: typeof motion;
  minTapTarget: number;
};

function buildTheme(scheme: 'light' | 'dark'): Theme {
  return {
    scheme,
    colors: scheme === 'dark' ? darkColors : lightColors,
    spacing,
    radius,
    typography,
    motion,
    minTapTarget,
  };
}

const ThemeContext = createContext<Theme>(buildTheme('light'));

/**
 * Wrap the app in this once (in src/app/_layout.tsx).
 * It follows the phone's light/dark setting automatically.
 * Pass `scheme` to force one (handy for tests and screenshots).
 */
export function ThemeProvider({
  children,
  scheme,
}: {
  children: ReactNode;
  scheme?: 'light' | 'dark';
}) {
  const system = useColorScheme();
  const active = scheme ?? (system === 'dark' ? 'dark' : 'light');
  const theme = useMemo(() => buildTheme(active), [active]);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
}

/** Use inside any component: `const { colors, spacing } = useTheme();` */
export function useTheme(): Theme {
  return useContext(ThemeContext);
}
