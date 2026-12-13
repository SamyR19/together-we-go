import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';
import Animated, { FadeIn, FadeOut, useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { SkyBackground } from '@/components/SkyBackground';
import { AppText, Button, TextField } from '@/components/ui';
import { useStore } from '@/data/store';
import { useTheme } from '@/theme';

const SLIDES = [
  {
    emoji: '🧳',
    title: 'Plan trips together',
    body: 'No more lost ideas in the group chat. Everyone adds ideas to one shared inbox.',
  },
  {
    emoji: '🗳️',
    title: 'Everyone gets a say',
    body: 'Vote on ideas. The app ranks them by what fits the group and tells you why.',
  },
  {
    emoji: '🌦️',
    title: 'Plans that bend',
    body: 'Every plan can have a backup. If it rains, one tap swaps it and everyone knows.',
  },
];

export default function Onboarding() {
  const { dispatch } = useStore();
  const { colors, spacing, radius } = useTheme();
  const reduceMotion = useReducedMotion();
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [error, setError] = useState<string>();
  const onNameStep = step === SLIDES.length;

  const next = () => {
    if (!onNameStep) return setStep(step + 1);
    const trimmed = name.trim();
    if (trimmed.length === 0) return setError('Add your first name so friends know who you are.');
    if (trimmed.length > 30) return setError('Keep it under 30 characters.');
    dispatch({ type: 'finishOnboarding', name: trimmed });
    router.replace('/');
  };

  const slide = SLIDES[step];
  const entering = reduceMotion ? undefined : FadeIn.duration(250);
  const exiting = reduceMotion ? undefined : FadeOut.duration(150);

  return (
    <View style={{ flex: 1 }}>
      <SkyBackground />
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
          <View style={{ alignItems: 'center', paddingTop: spacing.lg }}>
            <View
              style={{
                backgroundColor: colors.surface,
                paddingHorizontal: spacing.lg,
                paddingVertical: spacing.xs,
                borderRadius: radius.pill,
              }}>
              <AppText variant="label">Together We Go</AppText>
            </View>
          </View>

          <View style={{ flex: 1, justifyContent: 'center', padding: spacing.xl }}>
            {onNameStep ? (
              <Animated.View key="name" entering={entering} exiting={exiting} style={{ gap: spacing.lg }}>
                <AppText style={{ fontSize: 72, lineHeight: 84, textAlign: 'center' }} importantForAccessibility="no">
                  👋
                </AppText>
                <AppText variant="display" style={{ textAlign: 'center' }}>
                  What should friends call you?
                </AppText>
                <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.lg }}>
                  <TextField
                    label="Your first name"
                    placeholder="Samy"
                    value={name}
                    onChangeText={(t) => {
                      setName(t);
                      setError(undefined);
                    }}
                    errorText={error}
                    autoFocus
                    returnKeyType="done"
                    onSubmitEditing={next}
                    autoCapitalize="words"
                  />
                </View>
              </Animated.View>
            ) : (
              <Animated.View key={step} entering={entering} exiting={exiting} style={{ gap: spacing.lg }}>
                <View
                  style={{
                    alignSelf: 'center',
                    width: 200,
                    height: 200,
                    borderRadius: 100,
                    backgroundColor: colors.surface,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <AppText style={{ fontSize: 96, lineHeight: 112 }} importantForAccessibility="no">
                    {slide.emoji}
                  </AppText>
                </View>
                <AppText variant="display" style={{ textAlign: 'center' }}>
                  {slide.title}
                </AppText>
                <View style={{ backgroundColor: colors.surface, borderRadius: radius.lg, padding: spacing.lg }}>
                  <AppText style={{ textAlign: 'center' }}>{slide.body}</AppText>
                </View>
              </Animated.View>
            )}
          </View>

          <View style={{ padding: spacing.xl, gap: spacing.lg }}>
            <View
              style={{ flexDirection: 'row', justifyContent: 'center', gap: spacing.sm }}
              accessible
              accessibilityLabel={`Step ${step + 1} of ${SLIDES.length + 1}`}>
              {[...SLIDES, null].map((_, i) => (
                <View
                  key={i}
                  style={{
                    width: i === step ? 24 : 8,
                    height: 8,
                    borderRadius: 4,
                    backgroundColor: i === step ? colors.text : colors.surface,
                  }}
                />
              ))}
            </View>
            <Button label={onNameStep ? "Let's go" : 'Continue'} size="lg" fullWidth onPress={next} />
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
