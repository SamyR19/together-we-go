import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { useEffect } from 'react';

import { useStore } from '@/data/store';
import { profileSetupKey } from '@/services/profileSetup';

/** People we've already opened it for while the app is running (so it never stacks up twice). */
const openedFor = new Set<string>();

/** Opens "Set up your profile" once, the first time you're signed in on this phone. */
export function ProfileSetupGate() {
  const { state, ready } = useStore();
  const meId = state.meId;
  useEffect(() => {
    if (!ready || !state.onboarded || !meId || openedFor.has(meId)) return;
    let cancelled = false;
    AsyncStorage.getItem(profileSetupKey(meId))
      .then((seen) => {
        if (seen || cancelled || openedFor.has(meId)) return;
        openedFor.add(meId);
        router.push('/profile-setup');
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [ready, state.onboarded, meId]);
  return null;
}
