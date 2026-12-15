import { View } from 'react-native';

import type { Place } from '@/domain/types';
import { useTheme } from '@/theme';

/** WEB: maps only work on phones, so the web shows a plain backdrop and the list. */
export type MapStyle = 'standard' | 'satellite';

export function PlaceMap(_props: { places: Place[]; onSelect: (id: string) => void; selectedId?: string; mapStyle?: MapStyle; radarUrl?: string; focusKey?: string; edgePadding?: { top: number; right: number; bottom: number; left: number } }) {
  const { colors } = useTheme();
  return <View style={{ flex: 1, backgroundColor: colors.surfaceMuted }} />;
}
