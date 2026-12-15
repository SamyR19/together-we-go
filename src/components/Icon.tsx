import type { LucideIcon } from 'lucide-react-native';
import { SymbolView, type SymbolViewProps } from 'expo-symbols';
import { Platform, type ColorValue } from 'react-native';

export type SFSymbol = Extract<SymbolViewProps['name'], string>;

/**
 * One icon, drawn the native way on each phone:
 * - iPhone: Apple's SF Symbols (they match the system and scale with text).
 * - Android and web: the matching Lucide icon.
 *
 * Icons are decoration. The words next to them carry the meaning, so
 * screen readers skip icons.
 */
export function Icon({ sf, fallback: Fallback, size = 22, color }: { sf: SFSymbol; fallback: LucideIcon; size?: number; color: string }) {
  if (Platform.OS === 'ios') {
    return <SymbolView name={sf} size={size} tintColor={color as ColorValue} weight="semibold" importantForAccessibility="no" accessibilityElementsHidden />;
  }
  return <Fallback size={size} color={color} strokeWidth={2.2} />;
}
