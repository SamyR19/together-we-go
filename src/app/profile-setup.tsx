import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { Check } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { SheetScreen } from '@/components/SheetScreen';
import { AppText, Button, Card, TextField } from '@/components/ui';
import { AVATAR_COLORS } from '@/cloud/rows';
import { useStore } from '@/data/store';
import { profileSetupKey } from '@/services/profileSetup';
import { validateName } from '@/services/validation';
import { useTheme } from '@/theme';

/**
 * SET UP YOUR PROFILE: shown once after you first sign in (and from
 * Profile → Edit profile). A big initial circle so friends know it's
 * you, your name, and a color you pick. You can skip it.
 */
export default function ProfileSetup() {
  const { edit } = useLocalSearchParams<{ edit?: string }>();
  const { state, saveMyProfile } = useStore();
  const { colors, spacing } = useTheme();
  const me = state.people[state.meId];
  const [name, setName] = useState(me?.name && me.name !== 'You' && me.name !== 'Traveler' ? me.name : '');
  const [color, setColor] = useState(me?.color ?? AVATAR_COLORS[4]);
  const [submitted, setSubmitted] = useState(false);
  const [busy, setBusy] = useState(false);
  const nameError = validateName(name);
  const initial = (name.trim()[0] ?? '?').toUpperCase();

  const done = async () => {
    await AsyncStorage.setItem(profileSetupKey(state.meId), '1').catch(() => {});
    if (router.canGoBack()) router.back();
    else router.replace('/');
  };

  const save = async () => {
    setSubmitted(true);
    if (nameError) return;
    setBusy(true);
    const result = await saveMyProfile({ name, color });
    setBusy(false);
    if (result.error) return Alert.alert("Couldn't save", result.error);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    void done();
  };

  return (
    <SheetScreen
      title={edit ? 'Edit profile' : 'Set up your profile'}
      subtitle="This is how friends see you in trips."
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button label="Save" size="lg" fullWidth loading={busy} onPress={save} />
          {edit ? null : <Button label="Skip for now" variant="ghost" fullWidth onPress={done} />}
        </View>
      }>
      <View style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
        <View
          accessible
          accessibilityLabel={`Your avatar: the letter ${initial}`}
          style={{
            width: 132,
            height: 132,
            borderRadius: 66,
            backgroundColor: color,
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 5,
            borderColor: '#FFFFFF',
            shadowColor: '#0B2A52',
            shadowOpacity: 0.18,
            shadowRadius: 18,
            shadowOffset: { width: 0, height: 8 },
          }}>
          <AppText maxFontSizeMultiplier={1} style={{ color: '#FFFFFF', fontSize: 58, lineHeight: 68, fontWeight: '700' }}>
            {initial}
          </AppText>
        </View>
      </View>

      <Card>
        <TextField
          label="First name"
          placeholder="Sam"
          value={name}
          onChangeText={setName}
          autoCapitalize="words"
          textContentType="givenName"
          maxLength={50}
          errorText={submitted ? (nameError ?? undefined) : undefined}
        />
        <AppText variant="label">Color</AppText>
        <View accessibilityRole="radiogroup" accessibilityLabel="Avatar color" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: spacing.md }}>
          {AVATAR_COLORS.map((c, i) => {
            const on = c === color;
            return (
              <Pressable
                key={c}
                accessibilityRole="radio"
                accessibilityState={{ checked: on }}
                accessibilityLabel={`Color ${i + 1} of ${AVATAR_COLORS.length}`}
                onPress={() => {
                  setColor(c);
                  void Haptics.selectionAsync();
                }}
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: 24,
                  backgroundColor: c,
                  alignItems: 'center',
                  justifyContent: 'center',
                  borderWidth: on ? 3 : 0,
                  borderColor: colors.surface,
                  outlineColor: c,
                  outlineWidth: on ? 2 : 0,
                  outlineStyle: 'solid',
                }}>
                {on ? <Icon sf="checkmark" fallback={Check} size={20} color="#FFFFFF" /> : null}
              </Pressable>
            );
          })}
        </View>
      </Card>
    </SheetScreen>
  );
}
