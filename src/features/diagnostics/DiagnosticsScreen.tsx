import { useTranslation } from 'react-i18next';

import { AppText } from '@/components/AppText';
import { ConnectionStatusCard } from '@/components/ConnectionStatusCard';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { initialConnectionState } from '@/domain/connection';

export function DiagnosticsScreen() {
  const { t } = useTranslation();
  return (
    <Screen scroll>
      <AppText variant="display" weight="bold">
        {t('diagnostics.title')}
      </AppText>
      <ConnectionStatusCard state={initialConnectionState} />
      <Surface>
        <EmptyState
          title={t('diagnostics.notConnectedTitle')}
          body={t('diagnostics.notConnectedBody')}
        />
      </Surface>
    </Screen>
  );
}
