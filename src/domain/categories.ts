import type { ExpenseCategory, PlaceCategory, SourceType } from './types';

export const PLACE_CATEGORIES: Record<PlaceCategory, { label: string; emoji: string }> = {
  food: { label: 'Food', emoji: '🍕' },
  cafe: { label: 'Cafe', emoji: '☕' },
  nightlife: { label: 'Nightlife', emoji: '🎭' },
  attraction: { label: 'Attraction', emoji: '📍' },
  outdoors: { label: 'Outdoors', emoji: '🌳' },
  museum: { label: 'Museum', emoji: '🏛️' },
  shopping: { label: 'Shopping', emoji: '🛍️' },
  stay: { label: 'Stay', emoji: '🛏️' },
};

export const EXPENSE_CATEGORIES: Record<ExpenseCategory, { label: string; emoji: string }> = {
  lodging: { label: 'Lodging', emoji: '🏠' },
  transport: { label: 'Transport', emoji: '🚕' },
  food: { label: 'Food', emoji: '🍔' },
  activities: { label: 'Activities', emoji: '🎟️' },
  shopping: { label: 'Shopping', emoji: '🛍️' },
  other: { label: 'Other', emoji: '🧾' },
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

export const COVER_EMOJIS = ['🌆', '🏖️', '🏔️', '🌲', '🎡', '🗽', '🏝️', '🎢'];
