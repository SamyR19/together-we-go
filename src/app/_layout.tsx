import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavThemeProvider } from 'expo-router';
import { ShareIntentProvider } from 'expo-share-intent';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { OfflineBanner } from '@/components/OfflineBanner';
import { ShareIntentHandler } from '@/components/ShareIntentHandler';
import { AuthProvider } from '@/data/auth';
import { StoreProvider } from '@/data/store';
import { sheetOptions } from '@/navigation/stackOptions';
import { ThemeProvider, useTheme } from '@/theme';

function RootStack() {
  const { colors, scheme } = useTheme();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const sheet = sheetOptions(colors);
  return (
    <NavThemeProvider
      value={{
        ...base,
        colors: { ...base.colors, primary: colors.primary, background: colors.background, card: colors.surface, text: colors.text, border: colors.border },
      }}>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ gestureEnabled: false, animation: 'fade' }} />
        <Stack.Screen name="new-trip" options={sheet} />
        <Stack.Screen name="join-trip" options={{ ...sheet, presentation: 'formSheet', sheetAllowedDetents: [0.6] }} />
        <Stack.Screen name="add-idea" options={sheet} />
        <Stack.Screen name="add-to-plan" options={sheet} />
        <Stack.Screen name="add-expense" options={sheet} />
        <Stack.Screen name="import" options={sheet} />
        <Stack.Screen name="link-message" options={sheet} />
        <Stack.Screen name="profile-setup" options={sheet} />
        <Stack.Screen name="invitations" options={sheet} />
        <Stack.Screen name="chat" />
        <Stack.Screen name="sign-in" options={sheet} />
        <Stack.Screen name="sign-up" options={sheet} />
        <Stack.Screen name="forgot-password" options={sheet} />
        <Stack.Screen name="reset-password" options={{ ...sheet, gestureEnabled: false }} />
      </Stack>
    </NavThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <ShareIntentProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <SafeAreaProvider>
          <ThemeProvider>
            <AuthProvider>
              <StoreProvider>
                <RootStack />
                <OfflineBanner />
                <ShareIntentHandler />
              </StoreProvider>
            </AuthProvider>
          </ThemeProvider>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </ShareIntentProvider>
  );
}
