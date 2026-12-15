import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams } from 'expo-router';
import { useRef, useState, type ComponentRef, type RefObject } from 'react';
import { Alert, Platform, Share, View } from 'react-native';
import { captureRef } from 'react-native-view-shot';

import { SheetScreen } from '@/components/SheetScreen';
import { Missing } from '@/components/trip/Missing';
import { AppText, Button } from '@/components/ui';
import { useTrip } from '@/data/store';
import type { Trip } from '@/domain/types';
import { planDays, planText } from '@/services/planExport';
import { formatDateRange } from '@/services/time';
import { useTheme } from '@/theme';

/** Days and plans that fit on one picture. The text version has everything. */
const MAX_DAYS = 4;
const MAX_LINES = 4;

/**
 * SHARE THE PLAN: a picture of the plan for a group chat or a story, or the
 * same plan as plain text. Both go through the phone's own share sheet.
 */
export default function SharePlan() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const trip = useTrip(id);
  const { spacing } = useTheme();
  const card = useRef<ComponentRef<typeof View>>(null);
  const [busy, setBusy] = useState(false);
  if (!trip) return <Missing />;

  const sharePicture = async () => {
    setBusy(true);
    try {
      const uri = await captureRef(card, { format: 'png', quality: 1, result: 'tmpfile' });
      await Share.share(Platform.OS === 'ios' ? { url: uri } : { message: planText(trip), url: uri });
      void Haptics.selectionAsync();
    } catch {
      Alert.alert("Couldn't make the picture", 'You can share the plan as text instead.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <SheetScreen
      title="Share the plan"
      subtitle="Send it to the group chat, or to friends who aren't in the app."
      footer={
        <View style={{ gap: spacing.sm }}>
          <Button label={busy ? 'Making the picture…' : 'Share as a picture'} fullWidth disabled={busy} onPress={() => void sharePicture()} />
          <Button label="Share as text" variant="secondary" fullWidth onPress={() => void Share.share({ message: planText(trip) })} />
        </View>
      }>
      <PlanCard trip={trip} cardRef={card} />
    </SheetScreen>
  );
}

/** The picture. Fixed colors so it looks the same in light and dark mode. */
function PlanCard({ trip, cardRef }: { trip: Trip; cardRef: RefObject<ComponentRef<typeof View> | null> }) {
  const days = planDays(trip);
  const shown = days.slice(0, MAX_DAYS);
  const more = days.length - shown.length;
  const white = '#FFFFFF';
  const soft = 'rgba(255,255,255,0.78)';

  return (
    <View
      ref={cardRef}
      collapsable={false}
      accessible
      accessibilityLabel={`Picture of the plan. ${planText(trip)}`}
      style={{ borderRadius: 28, overflow: 'hidden' }}>
      <LinearGradient colors={['#0B2A52', '#1D64D8', '#4F9BF5']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ padding: 24, gap: 18 }}>
        <View style={{ gap: 4 }}>
          <AppText variant="caption" style={{ color: soft, letterSpacing: 1 }}>
            OUR PLAN
          </AppText>
          <AppText variant="title" style={{ color: white }} numberOfLines={2}>
            {trip.title}
          </AppText>
          <AppText variant="small" style={{ color: soft }}>
            {[trip.destination, trip.startDate ? formatDateRange(trip.startDate, trip.endDate) : ''].filter(Boolean).join(' · ')}
          </AppText>
        </View>

        {shown.length === 0 ? (
          <AppText variant="body" style={{ color: white }}>
            Plans coming soon.
          </AppText>
        ) : (
          shown.map((d) => (
            <View key={d.day} style={{ gap: 6, padding: 14, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.14)' }}>
              <AppText variant="label" style={{ color: white }}>
                {d.label}
              </AppText>
              {d.lines.slice(0, MAX_LINES).map((l, i) => (
                <View key={i} style={{ flexDirection: 'row', gap: 10 }}>
                  <AppText variant="small" style={{ color: soft, width: 70 }}>
                    {l.time}
                  </AppText>
                  <View style={{ flex: 1 }}>
                    <AppText variant="small" style={{ color: white }} numberOfLines={1}>
                      {l.name}
                    </AppText>
                    {l.backup ? (
                      <AppText variant="caption" style={{ color: soft }} numberOfLines={1}>
                        If it rains: {l.backup}
                      </AppText>
                    ) : null}
                  </View>
                </View>
              ))}
              {d.lines.length > MAX_LINES ? (
                <AppText variant="caption" style={{ color: soft }}>
                  +{d.lines.length - MAX_LINES} more
                </AppText>
              ) : null}
            </View>
          ))
        )}
        {more > 0 ? (
          <AppText variant="caption" style={{ color: soft }}>
            +{more} more day{more > 1 ? 's' : ''}
          </AppText>
        ) : null}

        <AppText variant="caption" style={{ color: soft }}>
          {trip.members.length} {trip.members.length === 1 ? 'traveler' : 'travelers'} · Planned with Together We Go
        </AppText>
      </LinearGradient>
    </View>
  );
}
