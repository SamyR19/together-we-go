import { router, useLocalSearchParams } from 'expo-router';

import { SelectRow } from '@/components/SelectRow';
import { SheetScreen } from '@/components/SheetScreen';
import { AppText, Card } from '@/components/ui';
import { useStore } from '@/data/store';

/**
 * SOCIAL IMPORT ENTRY POINT
 * Opening togetherwego://import?url=<link> lands here. You pick which
 * trip the idea belongs to, then confirm it on the Add Idea sheet.
 * (The full share-sheet button inside TikTok/Instagram needs the
 * development build; see docs/08-dev-setup.md.)
 */
export default function ImportLink() {
  const { url } = useLocalSearchParams<{ url?: string }>();
  const { state } = useStore();

  return (
    <SheetScreen title="Save to a trip" subtitle={url ? 'Pick which trip this idea is for' : undefined}>
      {url ? (
        <Card>
          <AppText variant="small" tone="muted" numberOfLines={2}>
            {url}
          </AppText>
        </Card>
      ) : (
        <AppText tone="muted">No link was shared.</AppText>
      )}
      {state.trips.map((t) => (
        <SelectRow
          key={t.id}
          label={`${t.coverEmoji} ${t.title}`}
          detail={t.destination}
          selected={false}
          onPress={() => {
            router.dismiss();
            router.push({ pathname: '/trip/[id]/add-idea', params: { id: t.id, url: url ?? '' } });
          }}
        />
      ))}
    </SheetScreen>
  );
}
