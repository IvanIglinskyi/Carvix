import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { colors, radii, spacing } from '@/theme/tokens';

/** Always-visible marker for simulator/test data. Shown wherever fixtures are rendered. */
export function ModeBanner() {
  const { t } = useTranslation();
  return (
    <View accessibilityRole="alert" accessibilityLabel={t('common.demoBadge')} style={styles.base}>
      <AppText variant="caption" weight="bold" style={styles.text}>
        {t('common.demoBadge')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  base: {
    alignSelf: 'flex-start',
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.statusDemo,
    backgroundColor: `${colors.statusDemo}24`,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  text: { color: colors.statusDemo, letterSpacing: 0.5 },
});
