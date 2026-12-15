import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Ticket, Users } from 'lucide-react-native';
import { useState } from 'react';
import { ActivityIndicator, Alert, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { IconTile, TripCover } from '@/components/IconTile';
import { SheetScreen } from '@/components/SheetScreen';
import { AppText, Button, Card } from '@/components/ui';
import { useStore } from '@/data/store';
import { useInvitations } from '@/hooks/useInvitations';
import { answerInvitation, type Invitation } from '@/services/invitations';
import { formatDateRange } from '@/services/time';
import { useTheme } from '@/theme';

/**
 * INVITATIONS: trips you were added to but haven't answered yet.
 * Accept to join the group, or decline (nothing is shared either way).
 */
export default function Invitations() {
  const { invitations, loading, error, reload, userId } = useInvitations();
  const { refresh } = useStore();
  const { spacing } = useTheme();
  const [busy, setBusy] = useState<string | null>(null);

  const answer = async (inv: Invitation, accept: boolean) => {
    if (!userId) return;
    setBusy(inv.tripId);
    const result = await answerInvitation(userId, inv.tripId, accept);
    setBusy(null);
    if (result.error) return Alert.alert(accept ? "Couldn't join" : "Couldn't decline", result.error);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    await Promise.all([reload(), refresh()]);
    if (accept) {
      router.dismiss();
      router.push(`/trip/${inv.tripId}`);
    }
  };

  const decline = (inv: Invitation) =>
    Alert.alert('Decline this invitation?', `You won't join ${inv.title}. The organizer can invite you again later.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Decline', style: 'destructive', onPress: () => void answer(inv, false) },
    ]);

  return (
    <SheetScreen title="Invitations" subtitle="Trips friends added you to">
      {loading && invitations.length === 0 ? (
        <View style={{ paddingVertical: spacing.xl, alignItems: 'center' }}>
          <ActivityIndicator accessibilityLabel="Loading invitations" />
        </View>
      ) : error ? (
        <Card>
          <AppText variant="heading">Couldn&apos;t load invitations</AppText>
          <AppText tone="muted">{error}</AppText>
          <Button label="Try again" variant="secondary" onPress={reload} />
        </Card>
      ) : invitations.length === 0 ? (
        <Card>
          <View style={{ alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.md }}>
            <IconTile sf="person.2.fill" lucide={Users} color="#1D64D8" size={56} />
            <AppText variant="heading">No invitations right now</AppText>
            <AppText tone="muted" style={{ textAlign: 'center' }}>
              When a friend adds you to a trip, it shows up here. Got a code from a friend instead?
            </AppText>
            <View style={{ alignSelf: 'stretch', marginTop: spacing.sm }}>
            <Button
              label="Join with a code"
              variant="secondary"
              fullWidth
              icon={<Icon sf="ticket" fallback={Ticket} size={18} color="#1D64D8" />}
              onPress={() => {
                router.dismiss();
                router.push('/join-trip');
              }}
            />
            </View>
          </View>
        </Card>
      ) : (
        invitations.map((inv) => (
          <Card key={inv.tripId}>
            <View style={{ flexDirection: 'row', gap: spacing.md, alignItems: 'center' }}>
              <TripCover cover={inv.cover} size={56} />
              <View style={{ flex: 1, gap: 2 }}>
                <AppText variant="bodyStrong">{inv.title}</AppText>
                {inv.destination || inv.startDate ? (
                  <AppText variant="small" tone="muted">
                    {[inv.destination, inv.startDate && inv.endDate ? formatDateRange(inv.startDate, inv.endDate) : undefined].filter(Boolean).join(' · ')}
                  </AppText>
                ) : null}
                {inv.invitedBy ? (
                  <AppText variant="small" tone="muted">
                    From {inv.invitedBy}
                    {inv.memberCount ? ` · ${inv.memberCount} going` : ''}
                  </AppText>
                ) : null}
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: spacing.md }}>
              <View style={{ flex: 1 }}>
                <Button label="Decline" variant="secondary" fullWidth disabled={busy === inv.tripId} onPress={() => decline(inv)} />
              </View>
              <View style={{ flex: 1 }}>
                <Button label="Join trip" fullWidth loading={busy === inv.tripId} onPress={() => void answer(inv, true)} />
              </View>
            </View>
          </Card>
        ))
      )}
    </SheetScreen>
  );
}
