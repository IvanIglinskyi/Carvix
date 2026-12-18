import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';

export function GarageScreen() {
  const { t } = useTranslation();
  return (
    <Screen scroll>
      <AppText variant="display" weight="bold">
        {t('garage.title')}
      </AppText>
      <Surface>
        <EmptyState title={t('garage.emptyTitle')} body={t('garage.emptyBody')} />
      </Surface>
    </Screen>
  );
}
