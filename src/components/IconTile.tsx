import { LinearGradient } from 'expo-linear-gradient';
import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

import { Glass } from '@/components/glass/Glass';
import { coverFor } from '@/domain/categories';

import { Icon, type SFSymbol } from './Icon';

/**
 * A white icon on a colored, rounded square, like the icons in the
 * iPhone's Settings app. We use these instead of emojis everywhere.
 * The shape is a "squircle" (continuous corners), Apple's app-icon shape.
 */
export function IconTile({
  sf,
  lucide,
  color,
  size = 36,
  round,
}: {
  sf: SFSymbol;
  lucide: LucideIcon;
  color: string;
  size?: number;
  /** A circle instead of a rounded square (used for map pins). */
  round?: boolean;
}) {
  return (
    <View
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{
        width: size,
        height: size,
        borderRadius: round ? size / 2 : size * 0.28,
        borderCurve: 'continuous',
        backgroundColor: color,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Icon sf={sf} fallback={lucide} size={Math.round(size * 0.52)} color="#FFFFFF" />
    </View>
  );
}

/** A trip's cover: its icon on a soft gradient tile. */
export function TripCover({ cover, size = 56 }: { cover: string | undefined; size?: number }) {
  const c = coverFor(cover);
  return (
    <LinearGradient
      colors={c.colors}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      style={{
        width: size,
        height: size,
        borderRadius: size * 0.28,
        borderCurve: 'continuous',
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Icon sf={c.sf} fallback={c.lucide} size={Math.round(size * 0.5)} color="#FFFFFF" />
    </LinearGradient>
  );
}

/**
 * The trip's icon on a piece of Liquid Glass. Used on top of the
 * colorful trip gradients, so the glass has color behind it to bend.
 */
export function CoverBadge({ cover, size = 88 }: { cover: string | undefined; size?: number }) {
  const c = coverFor(cover);
  return (
    <Glass variant="clear" style={{ width: size, height: size, borderRadius: size * 0.3 }}>
      <View
        importantForAccessibility="no-hide-descendants"
        accessibilityElementsHidden
        style={{
          width: size,
          height: size,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <Icon sf={c.sf} fallback={c.lucide} size={Math.round(size * 0.46)} color="#FFFFFF" />
      </View>
    </Glass>
  );
}
