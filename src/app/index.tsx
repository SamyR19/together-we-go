import { useRouter } from 'expo-router';
import { Palette } from 'lucide-react-native';

import { AppText, Button, Card, Screen, StatusBadge } from '@/components/ui';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useTheme } from '@/theme';

/**
 * Week 1 home screen. This is a placeholder until the real Home
 * (trip list) is built. It proves the app runs and links to the
 * design system gallery.
 */
export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <Screen>
      <AppText variant="display">Plan trips together.</AppText>
      <AppText tone="muted">
        Group Fit, Decision Room, and Flex Itinerary are coming next. For now, check out the
        building blocks.
      </AppText>

      <Card>
        <AppText variant="heading">Setup check</AppText>
        <StatusBadge
          status={isSupabaseConfigured ? 'confirmed' : 'backup'}
          label={isSupabaseConfigured ? 'Database connected' : 'Demo mode (no .env file)'}
        />
      </Card>

      <Button
        label="Open the design system"
        icon={<Palette size={20} color={colors.onPrimary} />}
        onPress={() => router.push('/design-system')}
        fullWidth
      />
    </Screen>
  );
}
