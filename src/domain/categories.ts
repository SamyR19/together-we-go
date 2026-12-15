import {
  BedDouble,
  Building,
  CarTaxiFront,
  Coffee,
  Drama,
  FerrisWheel,
  House,
  Landmark,
  MapPin,
  Mountain,
  Receipt,
  RollerCoaster,
  ShoppingBag,
  Ticket,
  TreePalm,
  TreePine,
  Trees,
  UtensilsCrossed,
  type LucideIcon,
} from 'lucide-react-native';

import type { SFSymbol } from '@/components/Icon';

import type { ExpenseCategory, PlaceCategory, SourceType } from './types';

/**
 * Every picture in the app is a real icon, not an emoji:
 * - `sf`: Apple's SF Symbol (used on iPhone)
 * - `lucide`: the matching Lucide icon (used on Android and the web)
 * - `color`: the tile color behind the white icon
 */
export type IconSpec = { sf: SFSymbol; lucide: LucideIcon; color: string };

export const PLACE_CATEGORIES: Record<PlaceCategory, { label: string } & IconSpec> = {
  food: {
    label: 'Food',
    sf: 'fork.knife',
    lucide: UtensilsCrossed,
    color: '#F2672E',
  },
  cafe: {
    label: 'Cafe',
    sf: 'cup.and.saucer.fill',
    lucide: Coffee,
    color: '#9A6A3F',
  },
  nightlife: {
    label: 'Nightlife',
    sf: 'theatermasks.fill',
    lucide: Drama,
    color: '#8E4FD6',
  },
  attraction: {
    label: 'Attraction',
    sf: 'mappin',
    lucide: MapPin,
    color: '#E5484D',
  },
  outdoors: {
    label: 'Outdoors',
    sf: 'tree.fill',
    lucide: Trees,
    color: '#2E9B57',
  },
  museum: {
    label: 'Museum',
    sf: 'building.columns.fill',
    lucide: Landmark,
    color: '#3E63DD',
  },
  shopping: {
    label: 'Shopping',
    sf: 'bag.fill',
    lucide: ShoppingBag,
    color: '#D6409F',
  },
  stay: {
    label: 'Stay',
    sf: 'bed.double.fill',
    lucide: BedDouble,
    color: '#0E8A8A',
  },
};

export const EXPENSE_CATEGORIES: Record<ExpenseCategory, { label: string } & IconSpec> = {
  lodging: {
    label: 'Lodging',
    sf: 'house.fill',
    lucide: House,
    color: '#0E8A8A',
  },
  transport: {
    label: 'Transport',
    sf: 'car.fill',
    lucide: CarTaxiFront,
    color: '#E0A100',
  },
  food: {
    label: 'Food',
    sf: 'fork.knife',
    lucide: UtensilsCrossed,
    color: '#F2672E',
  },
  activities: {
    label: 'Activities',
    sf: 'ticket.fill',
    lucide: Ticket,
    color: '#8E4FD6',
  },
  shopping: {
    label: 'Shopping',
    sf: 'bag.fill',
    lucide: ShoppingBag,
    color: '#D6409F',
  },
  other: { label: 'Other', sf: 'receipt', lucide: Receipt, color: '#6B7280' },
};

export const SOURCE_LABELS: Record<SourceType, string> = {
  manual: 'Added by hand',
  link: 'Web link',
  tiktok: 'From TikTok',
  instagram: 'From Instagram',
  youtube: 'From YouTube',
  maps: 'From Maps',
};

export const HARD_NO_OPTIONS = ['heights', 'water', 'late night', 'seafood', 'pizza', 'boat', 'fine dining', 'long walks'];

/** Trip covers: an icon on a two-color gradient. */
export type CoverId = 'city' | 'beach' | 'mountains' | 'forest' | 'fair' | 'landmark' | 'island' | 'themepark';

export const TRIP_COVERS: Record<CoverId, { label: string; sf: SFSymbol; lucide: LucideIcon; colors: [string, string] }> = {
  city: {
    label: 'City',
    sf: 'building.2.fill',
    lucide: Building,
    colors: ['#3E63DD', '#8DA4EF'],
  },
  beach: {
    label: 'Beach',
    sf: 'beach.umbrella.fill',
    lucide: TreePalm,
    colors: ['#0E8AB8', '#6ED3E8'],
  },
  mountains: {
    label: 'Mountains',
    sf: 'mountain.2.fill',
    lucide: Mountain,
    colors: ['#4B5C7A', '#A3B4CF'],
  },
  forest: {
    label: 'Forest',
    sf: 'tree.fill',
    lucide: TreePine,
    colors: ['#1F7A4D', '#7BCB94'],
  },
  fair: {
    label: 'Fair',
    sf: 'balloon.2.fill',
    lucide: FerrisWheel,
    colors: ['#C2410C', '#F7A266'],
  },
  landmark: {
    label: 'Landmark',
    sf: 'building.columns.fill',
    lucide: Landmark,
    colors: ['#7C3AED', '#C4A6F7'],
  },
  island: {
    label: 'Island',
    sf: 'sun.horizon.fill',
    lucide: TreePalm,
    colors: ['#E8590C', '#FFC078'],
  },
  themepark: {
    label: 'Theme park',
    sf: 'sparkles',
    lucide: RollerCoaster,
    colors: ['#D6409F', '#F7A8D8'],
  },
};

export const COVER_IDS = Object.keys(TRIP_COVERS) as CoverId[];

/** Older saved trips stored an emoji. Map those to the new covers. */
const LEGACY_COVERS: Record<string, CoverId> = {
  '🌆': 'city',
  '🏖️': 'beach',
  '🏔️': 'mountains',
  '🌲': 'forest',
  '🎡': 'fair',
  '🗽': 'landmark',
  '🏝️': 'island',
  '🎢': 'themepark',
};

export function coverFor(value: string | undefined) {
  const id: CoverId = value && value in TRIP_COVERS ? (value as CoverId) : (LEGACY_COVERS[value ?? ''] ?? 'city');
  return { id, ...TRIP_COVERS[id] };
}
