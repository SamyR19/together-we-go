import * as Haptics from 'expo-haptics';
import { Luggage, Users } from 'lucide-react-native';
import { Pressable, View } from 'react-native';

import { Glass } from '@/components/glass/Glass';
import { Icon } from '@/components/Icon';
import { AppText } from '@/components/ui';
import { useTheme } from '@/theme';

/**
 * THE ACTIVITY PILL at the top of Trips home. Two buttons in one glass pill:
 * - suitcase: your active trips (tap to show only those)
 * - people: trip invitations waiting for you (tap to open them). A small
 *   red dot shows only when at least one is waiting.
 */
export function ActivityPill({
  activeTrips,
  invitations,
  activeOnly,
  onTrips,
  onInvitations,
}: {
  activeTrips: number;
  invitations: number;
  activeOnly: boolean;
  onTrips: () => void;
  onInvitations: () => void;
}) {
  const { colors, radius } = useTheme();
  const segment = (pressed: boolean, on = false) => ({
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    gap: 8,
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
    backgroundColor: on ? colors.primary : pressed ? 'rgba(0,0,0,0.06)' : 'transparent',
  });

  return (
    <View style={{ borderRadius: radius.pill, shadowColor: '#0B2A52', shadowOpacity: 0.14, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } }}>
      <Glass style={{ borderRadius: radius.pill }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', padding: 2 }}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${activeTrips} active ${activeTrips === 1 ? 'trip' : 'trips'}`}
            accessibilityHint={activeOnly ? 'Shows all trips again' : 'Shows only your active trips'}
            accessibilityState={{ selected: activeOnly }}
            onPress={() => {
              void Haptics.selectionAsync();
              onTrips();
            }}
            style={({ pressed }) => segment(pressed, activeOnly)}>
            <Icon sf="suitcase.fill" fallback={Luggage} size={18} color={activeOnly ? colors.onPrimary : colors.primary} />
            <AppText variant="bodyStrong" maxFontSizeMultiplier={1.4} style={activeOnly ? { color: colors.onPrimary } : undefined}>
              {activeTrips}
            </AppText>
          </Pressable>
          <View style={{ width: 1, height: 20, backgroundColor: colors.border }} />
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={invitations === 0 ? 'No trip invitations' : `${invitations} trip ${invitations === 1 ? 'invitation' : 'invitations'} waiting`}
            accessibilityHint="Opens your invitations"
            onPress={() => {
              void Haptics.selectionAsync();
              onInvitations();
            }}
            style={({ pressed }) => segment(pressed)}>
            <View>
              <Icon sf="person.2.fill" fallback={Users} size={18} color={colors.primary} />
              {invitations > 0 ? (
                <View
                  style={{
                    position: 'absolute',
                    top: -3,
                    right: -5,
                    width: 10,
                    height: 10,
                    borderRadius: 5,
                    backgroundColor: '#E5484D',
                    borderWidth: 1.5,
                    borderColor: '#FFFFFF',
                  }}
                />
              ) : null}
            </View>
            <AppText variant="bodyStrong" maxFontSizeMultiplier={1.4}>
              {invitations}
            </AppText>
          </Pressable>
        </View>
      </Glass>
    </View>
  );
}
