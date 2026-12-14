import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';
import { Banknote, CalendarDays, Camera, CircleCheck, CloudRain, Lock, MapPin, SquarePlay, Users, UtensilsCrossed } from 'lucide-react-native';
import Animated, { Easing, FadeInRight, useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { IconTile } from '@/components/IconTile';
import { AppText, Button } from '@/components/ui';
import { useAuth } from '@/data/auth';
import { useStore } from '@/data/store';
import type { IconSpec } from '@/domain/categories';
import { maxFontScale, useTheme } from '@/theme';

/** `x` nudges each card a little left or right so the stack feels hand-placed. No tilting. */
type Card = { icon: IconSpec; title: string; detail: string; x: number };

const SLIDES: { before: string; highlight: string; after: string; body: string; cards: Card[] }[] = [
  {
    before: 'Every idea in',
    highlight: 'one place',
    after: '',
    body: 'Paste a TikTok, Instagram, or Maps link. No more lost ideas in the group chat.',
    cards: [
      { icon: { sf: 'play.rectangle.fill', lucide: SquarePlay, color: '#111827' }, title: 'From TikTok', detail: 'River kayak tour', x: -18 },
      { icon: { sf: 'mappin.circle.fill', lucide: MapPin, color: '#E5484D' }, title: 'From Maps', detail: 'Art Institute', x: 18 },
      { icon: { sf: 'camera.fill', lucide: Camera, color: '#D6409F' }, title: 'From Instagram', detail: "Lou Malnati's", x: -6 },
    ],
  },
  {
    before: 'Decide',
    highlight: 'fairly',
    after: 'as a group',
    body: 'Everyone votes. The app shows what fits everyone’s time and budget, and why.',
    cards: [
      { icon: { sf: 'fork.knife', lucide: UtensilsCrossed, color: '#F2672E' }, title: "Lou Malnati's", detail: '96 / 100 · fits everyone', x: -18 },
      { icon: { sf: 'calendar', lucide: CalendarDays, color: '#3E63DD' }, title: 'Sat 11 AM – 6 PM', detail: 'Everyone is free', x: 18 },
      { icon: { sf: 'lock.fill', lucide: Lock, color: '#4B5563' }, title: 'Budgets stay private', detail: 'Only totals are shared', x: -6 },
    ],
  },
  {
    before: 'A plan with',
    highlight: 'backups',
    after: '',
    body: 'Rain? Swap in the backup with one tap. Split costs evenly and settle up fast.',
    cards: [
      { icon: { sf: 'cloud.rain.fill', lucide: CloudRain, color: '#0E8AB8' }, title: 'Rain at noon', detail: 'Swap in: Art Institute', x: -18 },
      { icon: { sf: 'banknote.fill', lucide: Banknote, color: '#2E9B57' }, title: "You're owed $45", detail: '1 payment to settle', x: 18 },
      { icon: { sf: 'checkmark.circle.fill', lucide: CircleCheck, color: '#1D64D8' }, title: 'Plan confirmed', detail: '5 of 5 going', x: -6 },
    ],
  },
];

/**
 * WELCOME: 3 quick slides, then a choice: make an account, sign in, or
 * try the demo (works offline, no account). The demo asks for a first name.
 */
export default function Welcome() {
  const { start } = useLocalSearchParams<{ start?: string }>();
  const { dispatch } = useStore();
  const { available } = useAuth();
  const { colors, spacing, radius, typography } = useTheme();
  const reduceMotion = useReducedMotion();
  const CHOOSE = available ? SLIDES.length : -1;
  const NAME = available ? SLIDES.length + 1 : SLIDES.length;
  const [step, setStep] = useState(start === 'choose' && available ? SLIDES.length : 0);
  const [name, setName] = useState('');
  const [error, setError] = useState<string>();
  const onName = step === NAME;
  const onChoose = step === CHOOSE;

  // `typed` comes from the keyboard's Go button, so a fast typist's last letters always count.
  const next = (typed?: string) => {
    if (!onName) return setStep(step + 1);
    const trimmed = (typed ?? name).trim();
    if (trimmed.length === 0) return setError('Add your first name so friends know who you are.');
    if (trimmed.length > 30) return setError('Keep it under 30 characters.');
    dispatch({ type: 'finishOnboarding', name: trimmed });
    router.replace('/');
  };

  // A short, calm slide-in: 24 points from the right with a soft ease, no bounce.
  // (No glass sits on the slides, so the quick fade is safe.)
  const entering = reduceMotion ? undefined : FadeInRight.duration(260).easing(Easing.out(Easing.cubic));
  const slide = SLIDES[step];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.surface }}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, padding: spacing.xl, gap: spacing.lg }}>
        <View style={{ alignItems: 'center' }}>
          <View style={{ backgroundColor: colors.surfaceMuted, borderRadius: radius.pill, paddingHorizontal: spacing.lg, paddingVertical: 6 }}>
            <AppText variant="label">Together We Go</AppText>
          </View>
        </View>

        {onChoose ? (
          <Animated.View key="choose" entering={entering} style={{ flex: 1, justifyContent: 'center', gap: spacing.lg }}>
            <View style={{ alignItems: 'center' }}>
              <IconTile sf="person.2.fill" lucide={Users} color="#1D64D8" size={72} />
            </View>
            <AppText variant="display" style={{ textAlign: 'center', fontSize: 36, lineHeight: 42 }} accessibilityRole="header">
              Plan with your real friends
            </AppText>
            <AppText tone="muted" style={{ textAlign: 'center' }}>
              Make a free account so everyone sees the same trip on their own phone. Or try the demo first: it works with no internet.
            </AppText>
          </Animated.View>
        ) : onName ? (
          <Animated.View key="name" entering={entering} style={{ flex: 1, justifyContent: 'center', gap: spacing.lg }}>
            <AppText variant="display" style={{ textAlign: 'center', fontSize: 36, lineHeight: 42 }}>
              What should friends call you?
            </AppText>
            <TextInput
              accessibilityLabel="Your first name"
              accessibilityHint={error}
              placeholder="First name"
              placeholderTextColor={colors.textMuted}
              value={name}
              onChangeText={(t) => {
                setName(t);
                setError(undefined);
              }}
              autoFocus
              autoComplete="given-name"
              textContentType="givenName"
              returnKeyType="go"
              onSubmitEditing={(e) => next(e.nativeEvent.text)}
              maxLength={40}
              maxFontSizeMultiplier={maxFontScale}
              style={[typography.heading, { textAlign: 'center', minHeight: 60, borderRadius: radius.lg, backgroundColor: colors.background, color: colors.text, paddingHorizontal: spacing.lg }]}
            />
            {error ? (
              <AppText tone="danger" style={{ textAlign: 'center' }} accessibilityLiveRegion="polite" accessibilityRole="alert">
                {error}
              </AppText>
            ) : null}
            <AppText variant="small" tone="muted" style={{ textAlign: 'center' }}>
              Demo mode: everything stays on this phone.
            </AppText>
          </Animated.View>
        ) : (
          <Animated.View key={step} entering={entering} style={{ flex: 1, justifyContent: 'center', gap: spacing.xl }}>
            <View style={{ gap: spacing.md, paddingVertical: spacing.lg }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {slide.cards.map((c) => (
                <View
                  key={c.title}
                  style={{
                    alignSelf: 'center',
                    transform: [{ translateX: c.x }],
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: spacing.md,
                    backgroundColor: colors.surface,
                    borderRadius: radius.lg,
                    borderCurve: 'continuous',
                    paddingVertical: spacing.md,
                    paddingHorizontal: spacing.lg,
                    minWidth: 236,
                    shadowColor: '#0B2A52',
                    shadowOpacity: 0.14,
                    shadowRadius: 18,
                    shadowOffset: { width: 0, height: 8 },
                    elevation: 6,
                  }}>
                  <IconTile {...c.icon} size={40} />
                  <View>
                    <AppText variant="bodyStrong">{c.title}</AppText>
                    <AppText variant="small" tone="muted">
                      {c.detail}
                    </AppText>
                  </View>
                </View>
              ))}
            </View>
            <View style={{ alignItems: 'center', gap: spacing.md }}>
              <View accessible accessibilityRole="header" accessibilityLabel={`${slide.before} ${slide.highlight} ${slide.after}`.trim()} style={{ alignItems: 'center', gap: 6 }}>
                <AppText variant="display" style={{ textAlign: 'center', fontSize: 36, lineHeight: 44 }}>
                  {slide.before}
                </AppText>
                <View style={{ backgroundColor: '#1E8E4E', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 2 }}>
                  <AppText variant="display" style={{ fontSize: 36, lineHeight: 46, color: '#FFFFFF' }}>
                    {slide.highlight}
                  </AppText>
                </View>
                {slide.after ? (
                  <AppText variant="display" style={{ textAlign: 'center', fontSize: 36, lineHeight: 44 }}>
                    {slide.after}
                  </AppText>
                ) : null}
              </View>
              <AppText tone="muted" style={{ textAlign: 'center' }}>
                {slide.body}
              </AppText>
            </View>
          </Animated.View>
        )}

        <View style={{ gap: spacing.lg }}>
          <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 6 }} accessible accessibilityLabel={`Step ${step + 1} of ${NAME + 1}`}>
            {Array.from({ length: NAME + 1 }, (_, i) => (
              <View key={i} style={{ width: i === step ? 22 : 8, height: 8, borderRadius: 4, backgroundColor: i === step ? '#1D64D8' : colors.border }} />
            ))}
          </View>
          {onChoose ? (
            <View style={{ gap: spacing.sm }}>
              <Button label="Create an account" size="lg" fullWidth onPress={() => router.push('/sign-up')} />
              <Button label="Sign in" variant="secondary" fullWidth onPress={() => router.push('/sign-in')} />
              <Button label="Try the demo" variant="ghost" fullWidth accessibilityHint="No account needed. Works offline with pretend friends." onPress={() => next()} />
            </View>
          ) : (
            <Button label={onName ? 'Get started' : 'Continue'} size="lg" fullWidth onPress={() => next()} />
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
