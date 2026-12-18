import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { ConnectionStatusCard } from '@/components/ConnectionStatusCard';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { initialConnectionState } from '@/domain/connection';

export function LiveDataScreen() {
  const { t } = useTranslation();
  return (
    <Screen scroll>
      <AppText variant="display" weight="bold">
        {t('liveData.title')}
      </AppText>
      <ConnectionStatusCard state={initialConnectionState} />
      <Surface>
        {/* Telemetry values (unit, timestamp, source, freshness) arrive with the data pipeline. */}
        <EmptyState title={t('liveData.noSourceTitle')} body={t('liveData.noSourceBody')} />
      </Surface>
    </Screen>
  );
}
