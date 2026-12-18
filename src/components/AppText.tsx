import { StyleSheet, Text, type TextProps } from 'react-native';

import { colors, typography, type TypographyVariant } from '@/theme/tokens';

type Tone = 'primary' | 'secondary' | 'tertiary' | 'accent';

export interface AppTextProps extends TextProps {
  variant?: TypographyVariant;
  tone?: Tone;
  weight?: keyof typeof typography.weight;
}

const toneColor: Record<Tone, string> = {
  primary: colors.textPrimary,
  secondary: colors.textSecondary,
  tertiary: colors.textTertiary,
  accent: colors.accent,
};

/** Themed text. Does not set a fixed height, so dynamic type can grow it. */
export function AppText({
  variant = 'body',
  tone = 'primary',
  weight,
  style,
  ...rest
}: AppTextProps) {
  return (
    <Text
      {...rest}
      style={[
        styles.base,
        {
          fontSize: typography.size[variant],
          lineHeight: typography.lineHeight[variant],
          color: toneColor[tone],
          fontWeight: weight ? typography.weight[weight] : undefined,
        },
        style,
      ]}
    />
  );
}

const styles = StyleSheet.create({
  base: {
    includeFontPadding: false,
  },
});
