import { router } from 'expo-router';
import { LogOut, UserRound } from 'lucide-react-native';
import { Alert, ScrollView, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Avatar } from '@/components/Avatar';
import { Glass } from '@/components/glass/Glass';
import { TAB_BAR_SPACE } from '@/components/glass/GlassTabBar';
import { Row } from '@/components/list/Row';
import { Section } from '@/components/list/Section';
import { SkyBackground } from '@/components/SkyBackground';
import { AppText, Card } from '@/components/ui';
import { useAuth } from '@/data/auth';
import { useStore } from '@/data/store';
import { useTheme } from '@/theme';

/** PROFILE: you on a sky, your numbers on glass tiles, then your account. */
export default function Profile() {
  const { state, saving, syncProblem } = useStore();
  const { session, signOut } = useAuth();
  const { colors, spacing, radius } = useTheme();
  const insets = useSafeAreaInsets();
  const me = state.people[state.meId];
  const ideas = state.trips.reduce((n, t) => n + t.places.filter((p) => p.submittedBy === state.meId).length, 0);
  const votes = state.trips.reduce((n, t) => n + t.votes.filter((v) => v.userId === state.meId).length, 0);
  const stats = [
    { value: state.trips.length, label: 'Trips' },
    { value: ideas, label: 'Ideas' },
    { value: votes, label: 'Votes' },
  ];

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0 }}>
        <SkyBackground height={420 + insets.top} />
      </View>
      <ScrollView contentContainerStyle={{ paddingTop: insets.top + spacing.lg, paddingHorizontal: spacing.lg, paddingBottom: TAB_BAR_SPACE, gap: spacing.xl }}>
        <View style={{ alignItems: 'center', gap: spacing.md }}>
          <AppText variant="title" style={{ color: "#FFFFFF" }} accessibilityRole="header">
            {me?.name ?? 'You'}
          </AppText>
          <View style={{ borderRadius: 60, borderWidth: 4, borderColor: '#FFFFFF', padding: 2 }}>{me ? <Avatar person={me} size={104} /> : null}</View>
        </View>

        <View style={{ flexDirection: 'row', gap: spacing.md }}>
          {stats.map((s) => (
            <Glass key={s.label} style={{ flex: 1, borderRadius: radius.lg }}>
              <View accessible accessibilityLabel={`${s.value} ${s.label}`} style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
                <AppText variant="title">{s.value}</AppText>
                <AppText variant="small" tone="muted">
                  {s.label}
                </AppText>
              </View>
            </Glass>
          ))}
        </View>

        <>
            <Card style={{ gap: spacing.sm, padding: spacing.xl }}>
              <AppText variant="heading">Your account</AppText>
              <AppText tone="muted">{session?.user.email}</AppText>
              <AppText variant="small" tone="muted">
                {saving ? 'Saving your changes…' : syncProblem ? `Not synced: ${syncProblem}` : 'Everything is synced. Friends in your trips see changes live.'}
              </AppText>
            </Card>
            <Section>
              <Row
                title="Edit profile"
                subtitle="Your name and avatar color"
                icon={{ sf: 'person.crop.circle', fallback: UserRound, color: '#1D64D8' }}
                onPress={() => router.push({ pathname: '/profile-setup', params: { edit: '1' } })}
              />
            </Section>
            <Section>
              <Row
                title="Sign out"
                destructive
                icon={{ sf: 'rectangle.portrait.and.arrow.right', fallback: LogOut, color: '#C0262D' }}
                accessibilityHint="Your trips stay saved in your account"
                onPress={() =>
                  Alert.alert('Sign out?', 'Your trips stay saved in your account. Sign in again any time.', [
                    { text: 'Cancel', style: 'cancel' },
                    {
                      text: 'Sign out',
                      style: 'destructive',
                      onPress: async () => {
                        await signOut();
                        router.replace({ pathname: '/onboarding', params: { start: 'choose' } });
                      },
                    },
                  ])
                }
              />
            </Section>
        </>
        <AppText variant="caption" tone="muted" style={{ textAlign: 'center' }}>
          Together We Go · FBLA Mobile App Development 2026–27
        </AppText>
      </ScrollView>
    </View>
  );
}
