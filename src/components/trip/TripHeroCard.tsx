import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { ArrowRight } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

import { AvatarStack } from '@/components/Avatar';
import { Glass } from '@/components/glass/Glass';
import { Icon } from '@/components/Icon';
import { AppText } from '@/components/ui';
import { useStore } from '@/data/store';
import type { Trip } from '@/domain/types';
import { nextStep, tripGradient } from '@/services/nextStep';
import { formatDateRange } from '@/services/time';
import { motion, useTheme } from '@/theme';

/**
 * A big, colorful trip card. The "next step" floats on a piece of glass
 * at the bottom, so the one thing to do is easy to spot.
 * White text sits on the darker top of the gradient (checked for contrast).
 */
export function TripHeroCard({ trip, onPress }: { trip: Trip; onPress: () => void }) {
  const { state } = useStore();
  const { radius, spacing } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const people = trip.members.map((m) => state.people[m.userId]).filter(Boolean);
  const step = nextStep(trip, state.meId);
  const [from, to] = tripGradient(trip.id);

  return (
    <Animated.View style={pressStyle}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${trip.title}, ${trip.destination}, ${formatDateRange(trip.startDate, trip.endDate)}, ${people.length} people. Next: ${step.title}.`}
        accessibilityHint="Opens the trip"
        onPressIn={() => !reduceMotion && scale.set(withSpring(0.97, motion.spring))}
        onPressOut={() => scale.set(withSpring(1, motion.spring))}
        onPress={() => {
          void Haptics.selectionAsync();
          onPress();
        }}>
        <LinearGradient
          colors={[from, to]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{ borderRadius: radius.xl, borderCurve: 'continuous', overflow: 'hidden', padding: spacing.lg, gap: spacing.lg, minHeight: 220 }}>
          <AppText
            style={{ position: 'absolute', right: -6, top: 4, fontSize: 112, lineHeight: 132, opacity: 0.95 }}
            importantForAccessibility="no-hide-descendants"
            accessibilityElementsHidden>
            {trip.coverEmoji}
          </AppText>
          <View style={{ gap: 2, paddingRight: 110 }}>
            <AppText variant="caption" style={{ color: '#FFFFFF', opacity: 0.95, textTransform: 'uppercase', letterSpacing: 0.6 }}>
              {formatDateRange(trip.startDate, trip.endDate)}
            </AppText>
            <AppText variant="title" style={{ color: '#FFFFFF' }} numberOfLines={2}>
              {trip.title}
            </AppText>
            <AppText variant="small" style={{ color: '#FFFFFF', opacity: 0.95 }}>
              {trip.destination}
            </AppText>
          </View>
          <View style={{ flex: 1 }} />
          <AvatarStack people={people} size={30} />
          <Glass style={{ borderRadius: radius.lg, borderCurve: 'continuous' }}>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, paddingLeft: spacing.lg }}>
              <View style={{ flex: 1 }}>
                <AppText variant="caption" tone="muted">
                  NEXT STEP
                </AppText>
                <AppText variant="bodyStrong">{step.title}</AppText>
              </View>
              <Icon sf="arrow.right.circle.fill" fallback={ArrowRight} size={26} color="#1D64D8" />
            </View>
          </Glass>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
