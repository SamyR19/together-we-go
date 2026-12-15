import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import * as Linking from 'expo-linking';
import { router, useLocalSearchParams } from 'expo-router';
import { Copy, DoorOpen, RefreshCw, Share2, UserPlus } from 'lucide-react-native';
import { useEffect, useState } from 'react';
import { Alert, Share } from 'react-native';

import { Avatar } from '@/components/Avatar';
import { Row } from '@/components/list/Row';
import { Section } from '@/components/list/Section';
import { ScreenScroll } from '@/components/ScreenScroll';
import { Missing } from '@/components/trip/Missing';
import { StatusBadge } from '@/components/ui';
import { useStore, useTrip } from '@/data/store';
import { inviteMessage } from '@/services/invite';
import { inviteTripMate, pendingInvitees } from '@/services/invitations';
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
  const { state, dispatch, makeNewJoinCode } = useStore();
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [invited, setInvited] = useState<Set<string>>(new Set());
  const [sending, setSending] = useState<string>();
  useEffect(() => {
    if (!id) return;
    let alive = true;
    void pendingInvitees(id).then((ids) => alive && setInvited(new Set(ids)));
    return () => {
      alive = false;
    };
  }, [id]);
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
  const organizer = trip.members.some((m) => m.userId === me && m.role === 'organizer');

  // US-02: only the organizer can make a new code. The old one stops working.
  const newCode = () =>
    Alert.alert('Make a new code?', `The code ${trip.joinCode} will stop working. People already in the trip stay in.`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Make new code',
        onPress: async () => {
          setBusy(true);
          const result = await makeNewJoinCode(trip.id);
          setBusy(false);
          setCopied(false);
          if (result.error) return Alert.alert("Couldn't make a new code", result.error);
          void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        },
      },
    ]);

  // People you've been on other trips with, who aren't in this one yet.
  const inTrip = new Set(trip.members.map((m) => m.userId));
  const tripMates = Object.values(state.people)
    .filter((p) => p.id !== me && !inTrip.has(p.id))
    .sort((a, b) => a.name.localeCompare(b.name));

  const invite = async (userId: string, name: string) => {
    setSending(userId);
    const result = await inviteTripMate(trip.id, userId);
    setSending(undefined);
    if (result.error) return Alert.alert(`Couldn't invite ${name}`, result.error);
    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setInvited((old) => new Set([...old, userId]));
  };

  const leave = () =>
    Alert.alert(`Leave ${trip.title}?`, 'The trip leaves your list and your private Group Fit answers are deleted. You can join again later with the code.', [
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

      <Section title="Invite" footer="Friends tap the link, or type the code on the Join screen.">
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
          onPress={() => void Share.share({ message: inviteMessage(trip, Linking.createURL('/join-trip', { queryParams: { code: trip.joinCode } })) })}
        />
        {organizer ? (
          <Row
            title={busy ? 'Making a new code…' : 'Make a new code'}
            subtitle="The old code stops working"
            icon={{ sf: 'arrow.clockwise', fallback: RefreshCw, color: '#B86E00' }}
            onPress={busy ? undefined : newCode}
          />
        ) : null}
      </Section>

      {organizer && tripMates.length > 0 ? (
        <Section title="People you've traveled with" footer="They'll see the invite on their Trips screen and can join with one tap.">
          {tripMates.map((p) => {
            const done = invited.has(p.id);
            return (
              <Row
                key={p.id}
                title={p.name}
                subtitle={done ? 'Invited' : sending === p.id ? 'Sending…' : 'Tap to invite'}
                leading={<Avatar person={p} size={36} />}
                trailing={done ? <StatusBadge status="confirmed" label="Invited" /> : undefined}
                icon={done ? undefined : { sf: 'person.badge.plus', fallback: UserPlus, color: '#1D64D8' }}
                accessibilityHint={done ? undefined : `Invites ${p.name} to ${trip.title}`}
                onPress={done || sending ? undefined : () => void invite(p.id, p.name)}
              />
            );
          })}
        </Section>
      ) : null}

      <Section>
        <Row title="Leave trip" destructive icon={{ sf: 'rectangle.portrait.and.arrow.right', fallback: DoorOpen, color: '#C0262D' }} onPress={leave} />
      </Section>
    </ScreenScroll>
  );
}
