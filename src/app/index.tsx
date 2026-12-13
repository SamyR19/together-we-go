import { Stack } from 'expo-router';
import { View } from 'react-native';

import { AppText } from '@/components/ui';
import { useTheme } from '@/theme';

/** Blank starting point. All screens were removed so we can redesign them. */
export default function Index() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.background }}>
      <Stack.Screen options={{ headerShown: false }} />
      <AppText variant="title">Together We Go</AppText>
    </View>
  );
}
