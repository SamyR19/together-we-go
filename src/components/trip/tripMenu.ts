import * as Haptics from 'expo-haptics';
import * as ImagePicker from 'expo-image-picker';
import { router } from 'expo-router';
import { ActionSheetIOS, Alert, Platform } from 'react-native';

import type { Action } from '@/data/reducer';
import type { Trip } from '@/domain/types';
import { setArchived } from '@/hooks/useArchivedTrips';
import { chooseCustomCover } from '@/hooks/useTripPhoto';

type MenuItem = { label: string; destructive?: boolean; run: () => void };

/**
 * THE "•••" MENU on a trip card. iPhone gets Apple's own action sheet;
 * Android gets a simple list. Anything that removes something asks first.
 */
export function openTripMenu(opts: {
  trip: Trip;
  isOrganizer: boolean;
  archived: boolean;
  hasCustomPhoto: boolean;
  dispatch: (a: Action) => void;
}) {
  const { trip, isOrganizer, archived, hasCustomPhoto, dispatch } = opts;
  void Haptics.selectionAsync();

  const pickPhoto = async () => {
    const picked = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], allowsEditing: true, aspect: [16, 11], quality: 0.8 });
    if (picked.canceled || !picked.assets[0]) return;
    await chooseCustomCover(trip.id, picked.assets[0].uri);
  };

  const items: MenuItem[] = [
    { label: 'Invite friends', run: () => router.push(`/trip/${trip.id}/people`) },
    ...(isOrganizer ? [{ label: 'Edit trip details', run: () => router.push({ pathname: '/new-trip', params: { edit: trip.id } }) }] : []),
    { label: 'Duplicate trip', run: () => router.push({ pathname: '/new-trip', params: { copy: trip.id } }) },
    { label: 'Choose cover photo', run: () => void pickPhoto() },
    ...(hasCustomPhoto ? [{ label: 'Use the city photo again', run: () => void chooseCustomCover(trip.id, null) }] : []),
    {
      label: archived ? 'Move back to My Trips' : 'Archive trip',
      run: () => {
        if (archived) return void setArchived(trip.id, false);
        Alert.alert(`Archive ${trip.title}?`, 'It moves to Archived at the bottom of My Trips. Only you stop seeing it there: you stay in the group, and you can bring it back any time.', [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Archive', onPress: () => void setArchived(trip.id, true) },
        ]);
      },
    },
    {
      label: 'Leave trip',
      destructive: true,
      run: () =>
        Alert.alert(`Leave ${trip.title}?`, 'The trip leaves your list and your private Group Fit answers are deleted. You can join again later with the code.', [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Leave trip',
            style: 'destructive',
            onPress: () => {
              void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              void setArchived(trip.id, false);
              dispatch({ type: 'leaveTrip', tripId: trip.id });
            },
          },
        ]),
    },
  ];

  if (Platform.OS === 'ios') {
    ActionSheetIOS.showActionSheetWithOptions(
      {
        title: trip.title,
        options: [...items.map((i) => i.label), 'Cancel'],
        cancelButtonIndex: items.length,
        destructiveButtonIndex: items.findIndex((i) => i.destructive),
      },
      (index) => items[index]?.run(),
    );
  } else {
    Alert.alert(trip.title, undefined, [...items.map((i) => ({ text: i.label, style: i.destructive ? ('destructive' as const) : ('default' as const), onPress: i.run })), { text: 'Cancel', style: 'cancel' as const }]);
  }
}
