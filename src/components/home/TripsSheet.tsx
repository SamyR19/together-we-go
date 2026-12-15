import { useEffect, useState, type ReactNode } from 'react';
import { Pressable, View, type NativeScrollEvent, type NativeSyntheticEvent, type ScrollViewProps } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { Extrapolation, interpolate, useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useTheme } from '@/theme';

export type SheetStop = 'collapsed' | 'middle' | 'expanded';
/** Where the sheet's top edge sits at each stop, in points from the top of the screen. */
export type SheetStops = Record<SheetStop, number>;

const ORDER: SheetStop[] = ['expanded', 'middle', 'collapsed'];
const SPOKEN: Record<SheetStop, string> = { collapsed: 'Pulled down', middle: 'Half open', expanded: 'Fully open' };

/**
 * MY TRIPS SHEET: a white sheet over the map that you can drag, like the
 * one in Flighty or Apple Maps. It has three stops:
 *  - collapsed: almost all the way down, so only the title row shows and
 *    you can use the whole map;
 *  - middle: about half the screen (where it starts);
 *  - expanded: near the top, and then the list scrolls.
 *
 * Drag the handle or the title row any time. Below the title, dragging
 * moves the sheet until it's fully open, then the list scrolls instead;
 * pulling the list down past its top drops the sheet back to the middle.
 * A quick flick goes to the next stop. Past the ends it stretches a little
 * and springs back. With Reduce Motion on it jumps straight to the stop.
 * VoiceOver: the handle is "adjustable", so swipe up or down on it to
 * open or close the sheet.
 */
export function TripsSheet({
  stops,
  stop,
  onStopChange,
  header,
  children,
  bottomSpace,
  screenHeight,
  refreshControl,
}: {
  stops: SheetStops;
  stop: SheetStop;
  onStopChange: (s: SheetStop) => void;
  /** Always visible, even when pulled down: the title row. */
  header: ReactNode;
  /** The trip cards. Scrolls once the sheet is fully open. */
  children: ReactNode;
  /** Room to leave at the bottom of the list (for the tab bar). */
  bottomSpace: number;
  screenHeight: number;
  refreshControl?: ScrollViewProps['refreshControl'];
}) {
  const { colors, spacing } = useTheme();
  const reduceMotion = useReducedMotion();
  const y = useSharedValue(stops[stop]);
  const start = useSharedValue(0);
  const [headerHeight, setHeaderHeight] = useState(120);

  // Move when the stop changes from outside (a pin was tapped) or the screen size changes.
  useEffect(() => {
    y.set(reduceMotion ? stops[stop] : withSpring(stops[stop], { damping: 30, stiffness: 280, overshootClamping: true }));
  }, [stop, stops.collapsed, stops.middle, stops.expanded, reduceMotion]); // eslint-disable-line react-hooks/exhaustive-deps

  const min = stops.expanded;
  const max = stops.collapsed;
  const mid = stops.middle;

  const settle = (velocityY: number) => {
    'worklet';
    // Look a little ahead in the direction of the flick, then go to the closest stop.
    const ahead = y.get() + velocityY * 0.18;
    const all = [min, mid, max];
    let best = 0;
    for (let i = 1; i < all.length; i++) if (Math.abs(all[i] - ahead) < Math.abs(all[best] - ahead)) best = i;
    const target = all[best];
    y.set(reduceMotion ? target : withSpring(target, { damping: 30, stiffness: 280, velocity: velocityY, overshootClamping: true }));
    scheduleOnRN(onStopChange, ORDER[best]);
  };

  const drag = (translationY: number) => {
    'worklet';
    const next = start.get() + translationY;
    // Rubber band: past either end it only moves a quarter as far.
    if (next < min) y.set(min - (min - next) * 0.25);
    else if (next > max) y.set(max + (next - max) * 0.25);
    else y.set(next);
  };

  const handlePan = usePanGesture({
    activeOffsetY: [-6, 6],
    onBegin: () => {
      'worklet';
      start.set(y.get());
    },
    onUpdate: (e) => {
      'worklet';
      drag(e.translationY);
    },
    onDeactivate: (e) => {
      'worklet';
      settle(e.velocityY);
    },
  });

  // Dragging the list area moves the sheet only until it's fully open.
  const bodyPan = usePanGesture({
    enabled: stop !== 'expanded',
    activeOffsetY: [-10, 10],
    failOffsetX: [-20, 20],
    onBegin: () => {
      'worklet';
      start.set(y.get());
    },
    onUpdate: (e) => {
      'worklet';
      drag(e.translationY);
    },
    onDeactivate: (e) => {
      'worklet';
      settle(e.velocityY);
    },
  });

  // Moves the real top edge (not a transform): iOS 26 works out its scroll-edge fade from
  // where the list really is, and with a transform that fade got stuck mid-card.
  const sheetStyle = useAnimatedStyle(() => ({ top: y.get() }));
  // Pulled all the way down, the cards fade away so only the title row shows above the tab bar.
  const bodyStyle = useAnimatedStyle(() => ({ opacity: interpolate(y.get(), [max - 90, max - 10], [1, 0], Extrapolation.CLAMP) }));

  const step = (dir: 1 | -1) => {
    const i = ORDER.indexOf(stop) + dir;
    if (ORDER[i]) onStopChange(ORDER[i]);
  };

  const onScrollEnd = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    // Pulled the list down well past its top: drop the sheet to the middle.
    if (stop === 'expanded' && e.nativeEvent.contentOffset.y < -70) onStopChange('middle');
  };

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          left: 0,
          right: 0,
          height: screenHeight - min + 200, // a bit extra so no gap shows while it stretches
          backgroundColor: colors.background,
          borderTopLeftRadius: 32,
          borderTopRightRadius: 32,
          borderCurve: 'continuous',
          shadowColor: '#000',
          shadowOpacity: 0.16,
          shadowRadius: 18,
          shadowOffset: { width: 0, height: -4 },
          elevation: 16,
        },
        sheetStyle,
      ]}>
      <GestureDetector gesture={handlePan}>
        <View onLayout={(e) => setHeaderHeight(e.nativeEvent.layout.height)} style={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.md }}>
          <Pressable
            accessibilityRole="adjustable"
            accessibilityLabel="My Trips sheet"
            accessibilityValue={{ text: SPOKEN[stop] }}
            accessibilityHint="Swipe up to open more, swipe down to see more map"
            accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }, { name: 'activate' }]}
            onAccessibilityAction={(e) => {
              if (e.nativeEvent.actionName === 'increment') step(-1);
              else if (e.nativeEvent.actionName === 'decrement') step(1);
              else onStopChange(stop === 'expanded' ? 'middle' : 'expanded');
            }}
            onPress={() => onStopChange(stop === 'collapsed' ? 'middle' : stop === 'middle' ? 'expanded' : 'middle')}
            hitSlop={{ top: 10, bottom: 6, left: 60, right: 60 }}
            style={{ alignSelf: 'center', paddingTop: 8, paddingBottom: 10, paddingHorizontal: 24 }}>
            <View style={{ width: 40, height: 5, borderRadius: 3, backgroundColor: colors.borderStrong }} />
          </Pressable>
          {header}
        </View>
      </GestureDetector>
      <GestureDetector gesture={bodyPan}>
        <Animated.View style={[{ height: screenHeight - min - headerHeight }, bodyStyle]}>
          <Animated.ScrollView
            scrollEnabled={stop === 'expanded'}
            showsVerticalScrollIndicator={stop === 'expanded'}
            onScrollEndDrag={onScrollEnd}
            refreshControl={stop === 'expanded' ? refreshControl : undefined}
            contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: bottomSpace, gap: spacing.lg }}>
            {children}
          </Animated.ScrollView>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  );
}
