import { DarkTheme, DefaultTheme, Stack, ThemeProvider as NavThemeProvider } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { StoreProvider } from '@/data/store';
import { ThemeProvider, useTheme } from '@/theme';

function AppStack() {
  const { colors, scheme } = useTheme();
  const base = scheme === 'dark' ? DarkTheme : DefaultTheme;
  const sheet = {
    presentation: 'formSheet' as const,
    sheetAllowedDetents: [0.92],
    sheetGrabberVisible: true,
    sheetCornerRadius: 28,
    headerShown: false,
    contentStyle: { backgroundColor: colors.background },
  };
  return (
    <NavThemeProvider
      value={{
        ...base,
        colors: {
          ...base.colors,
          primary: colors.primary,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
        },
      }}>
      <StatusBar style={scheme === 'dark' ? 'light' : 'dark'} />
      <Stack
        screenOptions={{
          headerBackButtonDisplayMode: 'minimal',
          headerShadowVisible: false,
          headerStyle: { backgroundColor: colors.background },
          headerTitleStyle: { fontWeight: '700' },
          contentStyle: { backgroundColor: colors.background },
        }}>
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen name="onboarding" options={{ headerShown: false, gestureEnabled: false }} />
        <Stack.Screen name="new-trip" options={sheet} />
        <Stack.Screen name="join-trip" options={sheet} />
        <Stack.Screen name="import" options={sheet} />
        <Stack.Screen name="trip/[id]/index" options={{ headerShown: false }} />
        <Stack.Screen name="trip/[id]/group-fit" options={{ title: 'Group Fit' }} />
        <Stack.Screen name="trip/[id]/ideas" options={{ title: 'Ideas Inbox' }} />
        <Stack.Screen name="trip/[id]/add-idea" options={sheet} />
        <Stack.Screen name="trip/[id]/decide" options={{ title: 'Decision Room' }} />
        <Stack.Screen name="trip/[id]/plan" options={{ title: 'Flex Itinerary' }} />
        <Stack.Screen name="trip/[id]/add-to-plan" options={sheet} />
        <Stack.Screen name="trip/[id]/wallet" options={{ title: 'Trip Wallet' }} />
        <Stack.Screen name="trip/[id]/add-expense" options={sheet} />
        <Stack.Screen name="trip/[id]/chat" options={{ title: 'Trip Chat' }} />
        <Stack.Screen name="design-system" options={{ title: 'Design system' }} />
      </Stack>
    </NavThemeProvider>
  );
}

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <ThemeProvider>
          <StoreProvider>
            <AppStack />
          </StoreProvider>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
