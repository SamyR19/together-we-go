import { createEventInCalendarAsync } from 'expo-calendar/legacy';
import * as Haptics from 'expo-haptics';
import { Alert, Platform } from 'react-native';

import type { CalendarDraft } from '@/services/planExport';

/**
 * ADD TO CALENDAR. Opens the phone's own "New Event" screen, already filled
 * in. The person checks it and taps Add, so the app never needs permission
 * to read their calendar.
 */
export async function addToCalendar(draft: CalendarDraft | undefined): Promise<void> {
  if (!draft) {
    Alert.alert('Nothing to add yet', 'Give the trip dates first.');
    return;
  }
  if (Platform.OS === 'web') {
    Alert.alert('Not on the web', 'Open Together We Go on your phone to add this to your calendar.');
    return;
  }
  try {
    const result = await createEventInCalendarAsync({
      title: draft.title,
      startDate: draft.startDate,
      endDate: draft.endDate,
      allDay: draft.allDay ?? false,
      location: draft.location,
      notes: draft.notes,
    });
    if (result.action === 'saved') void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    Alert.alert("Couldn't open your calendar", 'Try again in a moment.');
  }
}
