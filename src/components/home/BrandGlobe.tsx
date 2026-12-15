import * as Haptics from 'expo-haptics';
import { useEffect } from 'react';
import { Pressable, View } from 'react-native';
import Animated, {
  Easing,
  cancelAnimation,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Circle, Defs, G, Path, RadialGradient, Stop } from 'react-native-svg';

import { Glass } from '@/components/glass/Glass';
import { motion } from '@/theme';

/** One "lap" of land, drawn twice side by side so it can turn forever. */
const LAND = [
  // a big continent with a bay
  'M10 40c8-12 26-16 38-10 9 4 6 14 15 17 10 4 16-4 23 3 5 6-1 16-10 19-12 4-18-3-28 2-10 6-12 18-24 13-12-5-20-29-14-44z',
  // a long southern continent
  'M60 78c7-4 15-1 17 6 3 9-4 17-2 26 1 7-5 12-10 8-6-5-4-14-8-21-4-8-4-16 3-19z',
  // islands
  'M98 30c5-3 12-1 13 4-3 5-10 7-15 3z',
  'M102 96c6-4 15-2 17 4-4 7-13 8-18 3z',
  'M26 104c4-2 9 0 9 4-3 3-8 4-11 1z',
];

const TILE = 128;

/**
 * THE TOGETHER WE GO GLOBE. A small planet in a lens of glass, with land
 * that slowly turns and a dotted trip route between two pins. Tap it to
 * open the Map tab.
 *
 * Motion is gentle (one turn every 40 seconds, a 4-point float) and stops
 * completely when Reduce Motion is on.
 */
export function BrandGlobe({ size = 120, onPress }: { size?: number; onPress: () => void }) {
  const reduceMotion = useReducedMotion();
  const spin = useSharedValue(0);
  const float = useSharedValue(0);
  const press = useSharedValue(1);
  const k = size / TILE;

  useEffect(() => {
    if (reduceMotion) return;
    spin.set(withRepeat(withTiming(1, { duration: 40000, easing: Easing.linear }), -1, false));
    float.set(
      withRepeat(
        withSequence(
          withTiming(1, { duration: 2600, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 2600, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        false,
      ),
    );
    return () => {
      cancelAnimation(spin);
      cancelAnimation(float);
    };
  }, [reduceMotion, spin, float]);

  const landStyle = useAnimatedStyle(() => ({ transform: [{ translateX: -spin.get() * size }] }));
  const floatStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -4 * float.get() }, { scale: press.get() }] }));

  const lens = size + 36;
  const art = lens + 64;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Open the map"
      accessibilityHint="Shows every trip idea on a map"
      onPressIn={() => !reduceMotion && press.set(withSpring(0.95, motion.spring))}
      onPressOut={() => press.set(withSpring(1, motion.spring))}
      onPress={() => {
        void Haptics.selectionAsync();
        onPress();
      }}
      hitSlop={8}>
      <Animated.View style={[{ width: art, height: lens + 20, alignItems: 'center', justifyContent: 'center' }, floatStyle]}>
        {/* Soft shadow on the "ground" under the lens, for depth */}
        <View
          style={{
            position: 'absolute',
            bottom: 2,
            width: size * 0.8,
            height: 14,
            borderRadius: 7,
            backgroundColor: '#0B2A52',
            opacity: 0.12,
            transform: [{ scaleX: 1.2 }],
          }}
        />

        {/* The lens of glass */}
        <Glass variant="clear" style={{ width: lens, height: lens, borderRadius: lens / 2 }}>
          <View style={{ width: lens, height: lens, alignItems: 'center', justifyContent: 'center' }}>
            {/* The planet */}
            <View
              style={{
                width: size,
                height: size,
                borderRadius: size / 2,
                overflow: 'hidden',
                shadowColor: '#0B2A52',
                shadowOpacity: 0.28,
                shadowRadius: 14,
                shadowOffset: { width: 0, height: 8 },
                backgroundColor: '#2D7FE8',
              }}>
              <Svg width={size} height={size} style={{ position: 'absolute' }}>
                <Defs>
                  <RadialGradient id="ocean" cx="38%" cy="32%" r="75%">
                    <Stop offset="0" stopColor="#8FD0FF" />
                    <Stop offset="0.55" stopColor="#3B8CF0" />
                    <Stop offset="1" stopColor="#1A56C4" />
                  </RadialGradient>
                </Defs>
                <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#ocean)" />
              </Svg>

              {/* Land, turning slowly (two copies side by side, so it loops) */}
              <Animated.View style={[{ position: 'absolute', top: 0, left: 0, width: size * 2, height: size, flexDirection: 'row' }, landStyle]}>
                {[0, 1].map((copy) => (
                  <Svg key={copy} width={size} height={size} viewBox={`0 0 ${TILE} ${TILE}`}>
                    <G opacity={0.95}>
                      {LAND.map((d) => (
                        <Path key={d} d={d} fill="#5CC98A" />
                      ))}
                    </G>
                  </Svg>
                ))}
              </Animated.View>

              {/* Light from the top left, shade on the bottom right, and thin lines */}
              <Svg width={size} height={size} style={{ position: 'absolute' }}>
                <Defs>
                  <RadialGradient id="shine" cx="30%" cy="24%" r="55%">
                    <Stop offset="0" stopColor="#FFFFFF" stopOpacity={0.55} />
                    <Stop offset="1" stopColor="#FFFFFF" stopOpacity={0} />
                  </RadialGradient>
                  <RadialGradient id="shade" cx="78%" cy="82%" r="70%">
                    <Stop offset="0" stopColor="#081F45" stopOpacity={0.45} />
                    <Stop offset="0.6" stopColor="#081F45" stopOpacity={0.08} />
                    <Stop offset="1" stopColor="#081F45" stopOpacity={0} />
                  </RadialGradient>
                </Defs>
                <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#shade)" />
                <Circle cx={size / 2} cy={size / 2} r={size / 2} fill="url(#shine)" />
                <G transform={`scale(${k})`} opacity={0.22}>
                  <Path d="M4 64 H124" stroke="#FFFFFF" strokeWidth={1} />
                  <Path d="M14 34 Q64 42 114 34" fill="none" stroke="#FFFFFF" strokeWidth={1} />
                  <Path d="M14 94 Q64 86 114 94" fill="none" stroke="#FFFFFF" strokeWidth={1} />
                </G>
                <Circle cx={size / 2} cy={size / 2} r={size / 2 - 0.75} fill="none" stroke="#FFFFFF" strokeOpacity={0.5} strokeWidth={1.5} />
              </Svg>
            </View>
          </View>
        </Glass>

        {/* A trip route arcing over the planet, between two pins */}
        <Svg width={art} height={lens + 20} style={{ position: 'absolute' }} pointerEvents="none">
          <Path
            d={`M${art * 0.16} ${lens * 0.62} C ${art * 0.26} ${lens * 0.02}, ${art * 0.74} ${lens * 0.02}, ${art * 0.84} ${lens * 0.5}`}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.5}
            strokeLinecap="round"
            strokeDasharray="0.5 8"
          />
          <G transform={`translate(${art * 0.16} ${lens * 0.62})`}>
            <Circle r={7.5} fill="#FFFFFF" />
            <Circle r={4} fill="#1D64D8" />
          </G>
          <G transform={`translate(${art * 0.84} ${lens * 0.5})`}>
            <Path d="M0 -26c-8.5 0-14.5 6-14.5 14.5 0 10.5 14.5 23.5 14.5 23.5s14.5-13 14.5-23.5c0-8.5-6-14.5-14.5-14.5z" fill="#E5484D" stroke="#FFFFFF" strokeWidth={2.5} />
            <Circle cy={-11.5} r={5} fill="#FFFFFF" />
          </G>
        </Svg>
      </Animated.View>
    </Pressable>
  );
}
