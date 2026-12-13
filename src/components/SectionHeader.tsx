import { View } from 'react-native';

import { AppText } from '@/components/ui';

export function SectionHeader({ title, detail }: { title: string; detail?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'baseline', justifyContent: 'space-between' }}>
      <AppText variant="heading">{title}</AppText>
      {detail ? (
        <AppText variant="small" tone="muted">
          {detail}
        </AppText>
      ) : null}
    </View>
  );
}
