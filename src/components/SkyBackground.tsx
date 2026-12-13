import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';

import { useTheme } from '@/theme';

/**
 * The soft blue sky behind hero areas. Decoration only: we never put
 * small text directly on the gradient, only big bold titles.
 */
export function SkyBackground({ children, height }: { children?: ReactNode; height?: number }) {
  const { colors } = useTheme();
  return (
    <View style={height ? { height } : StyleSheet.absoluteFill}>
      <LinearGradient colors={colors.sky} style={StyleSheet.absoluteFill} />
      <View
        style={StyleSheet.absoluteFill}
        pointerEvents="none"
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants">
        <Cloud top={40} left={-30} size={120} />
        <Cloud top={90} right={-40} size={150} />
      </View>
      {children}
    </View>
  );
}

function Cloud({ top, left, right, size }: { top: number; left?: number; right?: number; size: number }) {
  return (
    <View style={{ position: 'absolute', top, left, right, width: size, height: size * 0.45, opacity: 0.55 }}>
      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: size * 0.28, borderRadius: size, backgroundColor: '#FFFFFF' }} />
      <View style={{ position: 'absolute', bottom: size * 0.1, left: size * 0.18, width: size * 0.38, height: size * 0.32, borderRadius: size, backgroundColor: '#FFFFFF' }} />
      <View style={{ position: 'absolute', bottom: size * 0.08, left: size * 0.45, width: size * 0.32, height: size * 0.26, borderRadius: size, backgroundColor: '#FFFFFF' }} />
    </View>
  );
}
