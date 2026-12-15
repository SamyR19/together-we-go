import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { router, type Href } from 'expo-router';
import { ArrowRight, CircleCheck, Ellipsis, MapPin } from 'lucide-react-native';
import { Pressable, View } from 'react-native';
import Animated, { useAnimatedStyle, useReducedMotion, useSharedValue, withSpring } from 'react-native-reanimated';

import { AvatarStack } from '@/components/Avatar';
import { Icon } from '@/components/Icon';
import { CoverBadge } from '@/components/IconTile';
import { openTripMenu } from '@/components/trip/tripMenu';
import { AppText } from '@/components/ui';
import { useStore } from '@/data/store';
import type { Trip } from '@/domain/types';
import { useTripPhoto } from '@/hooks/useTripPhoto';
import { tripGradient } from '@/services/nextStep';
import { formatDateRange } from '@/services/time';
import { countdown, STATUS_LABEL, tripProgress, tripStatus, type PlanTask, type TripStatus } from '@/services/tripProgress';
import { motion, useTheme } from '@/theme';

const STATUS_DOT: Record<TripStatus, string> = {
  planning: '#FFC53D',
  upcoming: '#7CC4FF',
  inProgress: '#4ADE80',
  completed: '#D1D5DB',
};

/** Where each kind of task lives in the app. */
export function taskHref(tripId: string, task: PlanTask): Href {
  const sub = { groupFit: 'group-fit', people: 'people', ideas: 'ideas', plan: 'plan', wallet: 'wallet', trip: '' }[task.route];
  return (sub ? `/trip/${tripId}/${sub}` : `/trip/${tripId}`) as Href;
}

/**
 * A TRIP CARD: a real photo of the place, the trip's status and countdown,
 * who's going, how far planning is, and the one next thing to do.
 *
 * - Tap the card to open the trip.
 * - Tap the next step to jump right to that task.
 * - Tap ••• for more (invite, edit, duplicate, cover photo, archive, leave).
 *
 * White text sits on a dark fade over the photo, so it stays readable on
 * bright pictures too. No photo? The card uses its own color gradient.
 */
export function TripHeroCard({ trip, archived = false }: { trip: Trip; archived?: boolean }) {
  const { state, dispatch, refresh } = useStore();
  const { radius, spacing, colors } = useTheme();
  const reduceMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const pressStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.get() }] }));
  const photo = useTripPhoto(trip.id, trip.destination);

  const people = trip.members.map((m) => state.people[m.userId]).filter(Boolean);
  const isOrganizer = trip.members.some((m) => m.userId === state.meId && m.role === 'organizer');
  const progress = tripProgress(trip, state.meId);
  const status = tripStatus(trip);
  const when = countdown(trip);
  const next = progress.next;
  const [from, to] = tripGradient(trip.id);
  const dates = trip.startDate && trip.endDate ? formatDateRange(trip.startDate, trip.endDate) : 'Dates not set';

  const label = [
    trip.title,
    trip.destination,
    dates,
    STATUS_LABEL[status],
    when,
    `${people.length} ${people.length === 1 ? 'traveler' : 'travelers'}`,
    `Planning ${progress.percent}% done, ${progress.remaining} left`,
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <Animated.View style={[pressStyle, { borderRadius: radius.xl, shadowColor: '#0B2A52', shadowOpacity: 0.16, shadowRadius: 18, shadowOffset: { width: 0, height: 10 } }]}>
      <View style={{ borderRadius: radius.xl, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: from }}>
        {/* ---------- The photo part ---------- */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityHint="Opens the trip"
          onPressIn={() => !reduceMotion && scale.set(withSpring(0.98, motion.spring))}
          onPressOut={() => scale.set(withSpring(1, motion.spring))}
          onPress={() => {
            void Haptics.selectionAsync();
            router.push(`/trip/${trip.id}`);
          }}>
          <View style={{ minHeight: 236, justifyContent: 'flex-end' }}>
            <LinearGradient colors={[from, to]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ position: 'absolute', inset: 0 }} />
            {photo ? (
              <Image
                source={{ uri: photo.uri }}
                style={{ position: 'absolute', inset: 0 }}
                contentFit="cover"
                contentPosition="center"
                transition={250}
                cachePolicy="memory-disk"
                accessible={false}
              />
            ) : photo === null ? (
              <View style={{ position: 'absolute', right: spacing.lg, top: spacing.xl + 28 }}>
                <CoverBadge cover={trip.cover} size={76} />
              </View>
            ) : null}
            {/* Dark fade so white text is readable on any photo */}
            <LinearGradient
              colors={['rgba(6,18,40,0.45)', 'rgba(6,18,40,0.05)', 'rgba(6,18,40,0.55)', 'rgba(6,18,40,0.88)']}
              locations={[0, 0.3, 0.62, 1]}
              style={{ position: 'absolute', inset: 0 }}
            />

            {/* Top row: status, countdown (menu button floats on top) */}
            <View style={{ position: 'absolute', top: spacing.md, left: spacing.md, right: 64, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, height: 28, borderRadius: 14, backgroundColor: 'rgba(6,18,40,0.55)' }}>
                <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: STATUS_DOT[status] }} />
                <AppText variant="caption" maxFontSizeMultiplier={1.4} style={{ color: '#FFFFFF', fontWeight: '600' }}>
                  {STATUS_LABEL[status]}
                </AppText>
              </View>
              {when ? (
                <AppText variant="caption" maxFontSizeMultiplier={1.4} style={{ color: '#FFFFFF', fontWeight: '600' }}>
                  {when}
                </AppText>
              ) : null}
            </View>

            {/* Title block */}
            <View style={{ padding: spacing.lg, paddingTop: 64, gap: 2 }}>
              <AppText variant="caption" style={{ color: '#FFFFFF', opacity: 0.92, textTransform: 'uppercase', letterSpacing: 0.6 }}>
                {dates}
              </AppText>
              <AppText variant="title" style={{ color: '#FFFFFF' }} numberOfLines={2}>
                {trip.title}
              </AppText>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                <Icon sf="mappin" fallback={MapPin} size={14} color="#FFFFFF" />
                <AppText variant="small" style={{ color: '#FFFFFF', opacity: 0.95, flexShrink: 1 }} numberOfLines={1}>
                  {trip.destination || 'Somewhere fun'}
                </AppText>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.md }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
                  <AvatarStack people={people} size={28} />
                  <AppText variant="small" style={{ color: '#FFFFFF', fontWeight: '600' }}>
                    {people.length} {people.length === 1 ? 'traveler' : 'travelers'}
                  </AppText>
                </View>
              </View>
              {photo?.credit ? (
                <AppText variant="caption" numberOfLines={1} maxFontSizeMultiplier={1.2} style={{ color: '#FFFFFF', opacity: 0.8, fontSize: 10, marginTop: spacing.sm, textAlign: 'right' }}>
                  {photo.credit}
                </AppText>
              ) : null}
            </View>
          </View>
        </Pressable>

        {/* ••• menu */}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`More for ${trip.title}`}
          hitSlop={4}
          onPress={() => openTripMenu({ trip, isOrganizer, archived, hasCustomPhoto: !!photo?.custom, dispatch, refresh })}
          style={({ pressed }) => ({
            position: 'absolute',
            top: spacing.sm,
            right: spacing.sm,
            width: 44,
            height: 44,
            borderRadius: 22,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: pressed ? 'rgba(6,18,40,0.75)' : 'rgba(6,18,40,0.55)',
          })}>
          <Icon sf="ellipsis" fallback={Ellipsis} size={20} color="#FFFFFF" />
        </Pressable>

        {/* ---------- Progress + next step, on white ---------- */}
        <View style={{ backgroundColor: colors.surface, padding: spacing.lg, gap: spacing.md }}>
          <View
            accessible
            accessibilityRole="progressbar"
            accessibilityLabel="Planning progress"
            accessibilityValue={{ min: 0, max: progress.total, now: progress.done, text: `${progress.done} of ${progress.total} done, ${progress.remaining} left` }}
            style={{ gap: 6 }}>
            <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', columnGap: spacing.md }}>
              <AppText variant="small" style={{ color: colors.text, fontWeight: '600' }}>
                Planning {progress.percent}%
              </AppText>
              <AppText variant="small" tone="muted">
                {progress.remaining === 0 ? `All ${progress.total} done` : `${progress.done} of ${progress.total} done · ${progress.remaining} left`}
              </AppText>
            </View>
            <View style={{ height: 8, borderRadius: 4, backgroundColor: colors.surfaceMuted, overflow: 'hidden' }}>
              <LinearGradient
                colors={progress.remaining === 0 ? ['#22A559', '#4ADE80'] : [colors.primary, '#5AA9FF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={{ width: `${Math.max(progress.percent, 4)}%`, height: 8, borderRadius: 4 }}
              />
            </View>
          </View>

          {next ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Next step: ${next.title}. ${next.detail}`}
              accessibilityHint="Opens this task"
              onPress={() => {
                void Haptics.selectionAsync();
                router.push(taskHref(trip.id, next));
              }}
              style={({ pressed }) => ({
                flexDirection: 'row',
                alignItems: 'center',
                gap: spacing.md,
                padding: spacing.md,
                paddingLeft: spacing.lg,
                borderRadius: radius.lg,
                borderCurve: 'continuous',
                backgroundColor: pressed ? colors.status.flexible.bg : colors.background,
              })}>
              <View style={{ flex: 1, gap: 1 }}>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                  <AppText variant="caption" style={{ color: colors.status.flexible.fg, fontWeight: '700', letterSpacing: 0.6 }}>
                    NEXT STEP
                  </AppText>
                  {next.priority === 'high' ? (
                    <View accessibilityLabel="Important" style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                      <View style={{ width: 6, height: 6, borderRadius: 3, backgroundColor: colors.danger }} />
                      <AppText variant="caption" style={{ color: colors.danger, fontWeight: '600' }}>
                        Important
                      </AppText>
                    </View>
                  ) : null}
                </View>
                <AppText variant="bodyStrong">
                  {next.title}
                </AppText>
                <AppText variant="small" tone="muted" numberOfLines={4}>
                  {next.detail}
                </AppText>
              </View>
              <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' }}>
                <Icon sf="arrow.right" fallback={ArrowRight} size={17} color={colors.onPrimary} />
              </View>
            </Pressable>
          ) : (
            <View
              accessible
              accessibilityLabel="Everything is planned. Enjoy the trip!"
              style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.md, borderRadius: radius.lg, backgroundColor: colors.status.confirmed.bg }}>
              <Icon sf="checkmark.seal.fill" fallback={CircleCheck} size={26} color={colors.status.confirmed.fg} />
              <View style={{ flex: 1 }}>
                <AppText variant="bodyStrong" style={{ color: colors.status.confirmed.fg }}>
                  Everything is planned
                </AppText>
                <AppText variant="small" style={{ color: colors.status.confirmed.fg }}>
                  Enjoy the trip! Check the plan or chat with the group.
                </AppText>
              </View>
            </View>
          )}
        </View>
      </View>
    </Animated.View>
  );
}
