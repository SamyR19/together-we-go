import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, TextInput, View } from 'react-native';
import Animated, { FadeInDown, useReducedMotion } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Glass } from '@/components/glass/Glass';
import { GlassButton } from '@/components/glass/GlassButton';
import { AppText } from '@/components/ui';
import { useStore } from '@/data/store';
import { maxFontScale, useTheme } from '@/theme';

/** Little "previews" of the app that float on glass. Decoration only. */
const PREVIEWS = [
  { emoji: '🍕', title: "Lou Malnati's", detail: '4 yes · fits everyone', offset: -28 },
  { emoji: '📅', title: 'Sat 11 AM – 6 PM', detail: 'Everyone is free', offset: 34 },
  { emoji: '💸', title: "You're owed $45", detail: '1 payment to settle', offset: -10 },
];

/** WELCOME: one screen. Say what the app does, then ask for a first name. */
export default function Welcome() {
  const { dispatch } = useStore();
  const { colors, spacing, radius, typography } = useTheme();
  const reduceMotion = useReducedMotion();
  const [name, setName] = useState('');
  const [error, setError] = useState<string>();

  const start = () => {
    const trimmed = name.trim();
    if (trimmed.length === 0) return setError('Add your first name so friends know who you are.');
    if (trimmed.length > 30) return setError('Keep it under 30 characters.');
    dispatch({ type: 'finishOnboarding', name: trimmed });
    router.replace('/');
  };

  return (
    <View style={{ flex: 1 }}>
      <LinearGradient colors={['#6FB6FF', '#2C74DC', '#1648A8']} locations={[0, 0.5, 1]} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={{ flex: 1 }}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1, padding: spacing.xl, gap: spacing.xl }}>
          <View style={{ flex: 1, justifyContent: 'center', gap: spacing.md }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {PREVIEWS.map((p, i) => (
              <Animated.View key={p.title} entering={reduceMotion ? undefined : FadeInDown.delay(150 + i * 120).springify().damping(18)} style={{ alignSelf: 'center', transform: [{ translateX: p.offset }] }}>
                <Glass style={{ borderRadius: radius.lg, borderCurve: 'continuous' }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.md, paddingHorizontal: spacing.lg, minWidth: 240 }}>
                    <AppText style={{ fontSize: 28, lineHeight: 34 }}>{p.emoji}</AppText>
                    <View>
                      <AppText variant="bodyStrong">{p.title}</AppText>
                      <AppText variant="small" tone="muted">
                        {p.detail}
                      </AppText>
                    </View>
                  </View>
                </Glass>
              </Animated.View>
            ))}
          </View>

          <View style={{ gap: spacing.sm }}>
            <AppText variant="display" style={{ color: '#FFFFFF', fontSize: 40, lineHeight: 46 }}>
              Plan trips together.
            </AppText>
            <AppText style={{ color: '#FFFFFF' }}>
              Every idea in one place. Votes that are fair. A plan with backups. Costs split evenly.
            </AppText>
          </View>

          <View style={{ gap: spacing.md }}>
            <Glass style={{ borderRadius: radius.pill }}>
              <TextInput
                accessibilityLabel="Your first name"
                accessibilityHint={error}
                placeholder="Your first name"
                placeholderTextColor={colors.textMuted}
                value={name}
                onChangeText={(t) => {
                  setName(t);
                  setError(undefined);
                }}
                autoComplete="given-name"
                textContentType="givenName"
                returnKeyType="go"
                onSubmitEditing={start}
                maxLength={40}
                maxFontSizeMultiplier={maxFontScale}
                style={[typography.body, { minHeight: 54, paddingHorizontal: spacing.xl, color: colors.text }]}
              />
            </Glass>
            {error ? (
              <View style={{ backgroundColor: colors.surface, borderRadius: radius.md, padding: spacing.md }} accessibilityLiveRegion="polite" accessibilityRole="alert">
                <AppText variant="small" tone="danger">
                  {error}
                </AppText>
              </View>
            ) : null}
            <GlassButton label="Get started" prominent onPress={start} />
            <AppText variant="caption" style={{ color: '#FFFFFF', textAlign: 'center', opacity: 0.95 }}>
              Demo mode: everything stays on this phone.
            </AppText>
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </View>
  );
}
