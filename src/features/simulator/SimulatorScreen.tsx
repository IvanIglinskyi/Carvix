import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { EmptyState } from '@/components/EmptyState';
import { ModeBanner } from '@/components/ModeBanner';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { spacing } from '@/theme/tokens';

/**
 * Development-only. Released builds never show this route. Milestone 0 has no fixtures yet;
 * when simulator data is added it must stay under this banner.
 */
export function SimulatorScreen() {
  const { t } = useTranslation();

  if (!__DEV__) {
    return (
      <Screen>
        <EmptyState title={t('simulator.unavailable')} />
      </Screen>
    );
  }

  return (
    <Screen scroll>
      <ModeBanner />
      <Surface>
        <AppText variant="bodyLarge" weight="semibold">
          {t('simulator.title')}
        </AppText>
        <AppText tone="secondary" style={{ marginTop: spacing.xxs }}>
          {t('simulator.body')}
        </AppText>
      </Surface>
    </Screen>
  );
}
