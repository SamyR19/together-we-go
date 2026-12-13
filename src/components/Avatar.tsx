import { View } from 'react-native';

import { AppText } from '@/components/ui';
import type { Person } from '@/domain/types';

/** A colored circle with the person's first letter. White text on these colors passes 4.5:1. */
export function Avatar({ person, size = 40 }: { person: Person; size?: number }) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={person.name}
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: person.color,
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 2,
        borderColor: '#FFFFFF',
      }}>
      <AppText
        variant="label"
        style={{ color: '#FFFFFF', fontSize: size * 0.42, lineHeight: size * 0.5 }}
        maxFontSizeMultiplier={1.2}>
        {person.name.charAt(0).toUpperCase()}
      </AppText>
    </View>
  );
}

/** Overlapping avatars, like the member row on a trip card. */
export function AvatarStack({ people, size = 32, max = 5 }: { people: Person[]; size?: number; max?: number }) {
  const shown = people.slice(0, max);
  const extra = people.length - shown.length;
  return (
    <View
      accessible
      accessibilityLabel={`${people.length} people: ${people.map((p) => p.name).join(', ')}`}
      style={{ flexDirection: 'row', alignItems: 'center' }}>
      {shown.map((p, i) => (
        <View key={p.id} style={{ marginLeft: i === 0 ? 0 : -size * 0.3 }} importantForAccessibility="no-hide-descendants">
          <Avatar person={p} size={size} />
        </View>
      ))}
      {extra > 0 ? (
        <AppText variant="caption" tone="muted" style={{ marginLeft: 6 }}>
          +{extra}
        </AppText>
      ) : null}
    </View>
  );
}
