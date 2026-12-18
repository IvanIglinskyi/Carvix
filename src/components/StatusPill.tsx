import { StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { colors, radii, spacing } from '@/theme/tokens';

export type StatusTone = 'ok' | 'warning' | 'error' | 'unknown' | 'stale' | 'demo';

const toneColor: Record<StatusTone, string> = {
  ok: colors.statusOk,
  warning: colors.statusWarning,
  error: colors.statusError,
  unknown: colors.statusUnknown,
  stale: colors.statusStale,
  demo: colors.statusDemo,
};

export interface StatusPillProps {
  label: string;
  tone: StatusTone;
}

export function StatusPill({ label, tone }: StatusPillProps) {
  const color = toneColor[tone];
  return (
    <View
      accessibilityRole="text"
      accessibilityLabel={label}
      style={[styles.base, { borderColor: color, backgroundColor: `${color}1F` }]}
    >
      <View style={[styles.dot, { backgroundColor: color }]} />
      <AppText variant="caption" weight="semibold" style={{ color }}>
        {label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: spacing.xs,
    borderWidth: StyleSheet.hairlineWidth,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
});
