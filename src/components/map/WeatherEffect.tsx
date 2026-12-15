import { useEffect, useMemo } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useReducedMotion, useSharedValue, withDelay, withRepeat, withTiming } from 'react-native-reanimated';

/**
 * A soft rain or snow effect that falls over the map, top to bottom.
 *
 * - Kept quiet on purpose: thin, see-through drops, so the map stays easy to read.
 * - Touches pass right through it, and screen readers skip it (it's decoration).
 * - "Reduce Motion" on: nothing moves, so we don't draw it at all.
 */
export function WeatherEffect({ type, intensity, onDark = false }: { type: 'rain' | 'snow'; intensity: 1 | 2 | 3; /** True over the satellite map, so drops are drawn lighter. */ onDark?: boolean }) {
  const reduceMotion = useReducedMotion();
  const { width, height } = useWindowDimensions();
  const count = (type === 'rain' ? [0, 26, 44, 64] : [0, 18, 30, 44])[intensity];

  // Same random layout every render, so drops don't jump around.
  const drops = useMemo(() => makeDrops(count, width, type), [count, width, type]);

  if (reduceMotion || count === 0) return null;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {drops.map(({ key, ...d }) => (
        <Drop key={key} type={type} height={height} onDark={onDark} {...d} />
      ))}
    </View>
  );
}

/** Places the drops with a fixed "random" pattern (same every time). */
function makeDrops(count: number, width: number, type: 'rain' | 'snow') {
  let seed = 7;
  const rand = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return Array.from({ length: count }, (_, i) => ({
    key: i,
    x: rand() * width,
    delay: rand() * (type === 'rain' ? 1400 : 6000),
    duration: type === 'rain' ? 900 + rand() * 500 : 7000 + rand() * 5000,
    size: type === 'rain' ? 14 + rand() * 14 : 4 + rand() * 5,
    drift: type === 'snow' ? (rand() - 0.5) * 60 : -18,
    alpha: type === 'rain' ? 0.25 + rand() * 0.25 : 0.55 + rand() * 0.35,
  }));
}

function Drop({ type, x, delay, duration, size, drift, alpha, height, onDark }: { type: 'rain' | 'snow'; x: number; delay: number; duration: number; size: number; drift: number; alpha: number; height: number; onDark: boolean }) {
  const t = useSharedValue(0);

  useEffect(() => {
    t.set(withDelay(delay, withRepeat(withTiming(1, { duration, easing: Easing.linear }), -1, false)));
    return () => cancelAnimation(t);
  }, [t, delay, duration]);

  const style = useAnimatedStyle(() => {
    const p = t.get();
    return {
      transform: [
        { translateY: -40 + p * (height + 80) },
        // Snow sways side to side; rain slants a little.
        { translateX: type === 'snow' ? Math.sin(p * Math.PI * 4) * drift * 0.5 : p * drift },
      ],
    };
  });

  const look =
    type === 'rain'
      ? { width: 1.5, height: size, borderRadius: 1, backgroundColor: onDark ? `rgba(220,235,255,${alpha})` : `rgba(40,90,170,${alpha})`, transform: [{ rotate: '12deg' }] }
      : // Soft white flakes. A faint shadow lets them show on the light map without a hard outline.
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: `rgba(255,255,255,${alpha})`,
          shadowColor: '#0B2A52',
          shadowOpacity: onDark ? 0 : 0.35,
          shadowRadius: 2.5,
          shadowOffset: { width: 0, height: 0.5 },
        };

  return (
    <Animated.View style={[{ position: 'absolute', top: 0, left: x }, style]}>
      <View style={look} />
    </Animated.View>
  );
}
