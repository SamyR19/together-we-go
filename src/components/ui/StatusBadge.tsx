import {
  CircleAlert,
  CircleCheck,
  CircleCheckBig,
  Clock,
  LifeBuoy,
  Vote,
  type LucideIcon,
} from 'lucide-react-native';
import { View } from 'react-native';

import { useTheme, type StatusKind } from '@/theme';

import { AppText } from './AppText';

/**
 * Every status has its own COLOR, ICON, and WORD. If someone can't see
 * color (color blindness, or a black-and-white printout for judges),
 * the icon and the word still say what's going on.
 */
export const STATUS_META: Record<StatusKind, { label: string; icon: LucideIcon }> = {
  confirmed: { label: 'Confirmed', icon: CircleCheck },
  flexible: { label: 'Flexible', icon: Clock },
  backup: { label: 'Backup', icon: LifeBuoy },
  completed: { label: 'Done', icon: CircleCheckBig },
  needsVote: { label: 'Needs vote', icon: Vote },
  conflict: { label: 'Conflict', icon: CircleAlert },
};

export type StatusBadgeProps = {
  status: StatusKind;
  /** Change the word if needed, like "Backup plan". */
  label?: string;
};

export function StatusBadge({ status, label }: StatusBadgeProps) {
  const { colors, radius, spacing } = useTheme();
  const meta = STATUS_META[status];
  const tone = colors.status[status];
  const Icon = meta.icon;
  const text = label ?? meta.label;

  return (
    <View
      accessible
      accessibilityRole="text"
      accessibilityLabel={`Status: ${text}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        alignSelf: 'flex-start',
        gap: spacing.xs,
        paddingHorizontal: spacing.sm,
        paddingVertical: spacing.xs,
        borderRadius: radius.pill,
        backgroundColor: tone.bg,
      }}>
      <Icon size={14} color={tone.fg} strokeWidth={2.5} />
      <AppText variant="caption" style={{ color: tone.fg }}>
        {text}
      </AppText>
    </View>
  );
}
