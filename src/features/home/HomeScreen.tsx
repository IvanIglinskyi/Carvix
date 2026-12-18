import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { ConnectionStatusCard } from '@/components/ConnectionStatusCard';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { initialConnectionState } from '@/domain/connection';

export function HomeScreen() {
  const { t } = useTranslation();
  return (
    <Screen scroll>
      <AppText variant="display" weight="bold">
        {t('home.title')}
      </AppText>
      <ConnectionStatusCard state={initialConnectionState} />
      <Surface>
        {/* No vehicle yet: Milestone 1 adds the garage. No placeholder telemetry is shown. */}
        <EmptyState title={t('home.noVehicleTitle')} body={t('home.noVehicleBody')} />
      </Surface>
    </Screen>
  );
}
