import { StyleSheet, View, type ViewProps } from 'react-native';

import { colors, radii, spacing } from '@/theme/tokens';

export interface SurfaceProps extends ViewProps {
  elevated?: boolean;
}

/** Glass-like card. Subtle translucency and a hairline border; no blur dependency in Milestone 0. */
export function Surface({ elevated = false, style, ...rest }: SurfaceProps) {
  return (
    <View
      {...rest}
      style={[
        styles.base,
        { backgroundColor: elevated ? colors.surfaceElevated : colors.surface },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    borderRadius: radii.lg,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.xs,
  },
});
