import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { Copy, DoorOpen, Share2 } from 'lucide-react-native';
import { useState } from 'react';
import { Alert, Share } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Row } from '@/components/list/Row';
import { Section } from '@/components/list/Section';
import { ScreenScroll } from '@/components/ScreenScroll';
import { Missing } from '@/components/trip/Missing';
import { StatusBadge } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import type { Role } from '@/domain/types';

const ROLE_LABELS: Record<Role, string> = { organizer: 'Organizer', member: 'Member', guest: 'Guest' };

/**
 * PEOPLE (US-04): everyone in the trip, their role, and whether they've
 * done Group Fit. Invite with the code, or leave the trip (US-05).
 * We never show anyone's Group Fit answers here, only "done" or "not yet".
 */
export default function People() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = useTrip(id);
  const { state, dispatch } = useStore();
  const [copied, setCopied] = useState(false);
  if (!trip) return <Missing />;

  const me = state.meId;
  // Organizers first, then everyone else A to Z, with you at the top of your group.
  const members = [...trip.members].sort((a, b) => {
    if (a.role !== b.role) return a.role === 'organizer' ? -1 : b.role === 'organizer' ? 1 : 0;
    if (a.userId === me) return -1;
    if (b.userId === me) return 1;
    return (state.people[a.userId]?.name ?? '').localeCompare(state.people[b.userId]?.name ?? '');
  });
  const doneCount = trip.members.filter((m) => m.groupFitDone).length;

  const leave = () =>
    Alert.alert(`Leave ${trip.title}?`, 'The trip and your private Group Fit answers will be removed from this phone. You can join again later with the code.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Leave trip',
        style: 'destructive',
        onPress: () => {
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          router.dismissTo('/');
          dispatch({ type: 'leaveTrip', tripId: trip.id });
        },
      },
    ]);

  return (
    <ScreenScroll>
      <Section title={`${trip.members.length} going`} footer={`${doneCount} of ${trip.members.length} have done Group Fit. Answers stay private.`}>
        {members.map((m) => {
          const person = state.people[m.userId] ?? { id: m.userId, name: 'Someone', color: '#6B7280' };
          const you = m.userId === me;
          return (
            <Row
              key={m.userId}
              title={you ? `${person.name} (you)` : person.name}
              subtitle={ROLE_LABELS[m.role]}
              leading={<Avatar person={person} size={36} />}
              trailing={<StatusBadge status={m.groupFitDone ? 'confirmed' : 'flexible'} label={m.groupFitDone ? 'Group Fit done' : 'Not yet'} />}
            />
          );
        })}
      </Section>

      <Section title="Invite" footer="Friends type this code on the Join screen.">
        <Row
          title={copied ? 'Copied!' : `Join code ${trip.joinCode}`}
          subtitle="Tap to copy"
          icon={{ sf: copied ? 'checkmark' : 'doc.on.doc', fallback: Copy, color: '#1D64D8' }}
          onPress={async () => {
            await Clipboard.setStringAsync(trip.joinCode);
            void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setCopied(true);
          }}
        />
        <Row
          title="Share an invite"
          icon={{ sf: 'square.and.arrow.up', fallback: Share2, color: '#2E9B57' }}
          onPress={() => void Share.share({ message: `Join my trip "${trip.title}" on Together We Go. Code: ${trip.joinCode}` })}
        />
      </Section>

      <Section>
        <Row title="Leave trip" destructive icon={{ sf: 'rectangle.portrait.and.arrow.right', fallback: DoorOpen, color: '#C0262D' }} onPress={leave} />
      </Section>
    </ScreenScroll>
  );
}
