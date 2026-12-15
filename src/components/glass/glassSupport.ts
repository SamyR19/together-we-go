import { isGlassEffectAPIAvailable, isLiquidGlassAvailable } from 'expo-glass-effect';
import { Platform } from 'react-native';

/**
 * Real Liquid Glass only exists on iOS 26 and newer. We check once.
 * Some early iOS 26 betas crash if you draw glass without the API, so we
 * check that too (the Expo docs say to).
 */
export const HAS_LIQUID_GLASS: boolean = (() => {
  if (Platform.OS !== 'ios') return false;
  try {
    return isLiquidGlassAvailable() && isGlassEffectAPIAvailable();
  } catch {
    return false;
  }
})();
