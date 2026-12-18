import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { ConnectionStatusCard } from '@/components/ConnectionStatusCard';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { initialConnectionState } from '@/domain/connection';
import { findSelectedVehicle, useGarage } from '@/features/garage/use-garage';
import { spacing } from '@/theme/tokens';

export function HomeScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { state } = useGarage();
  const vehicle = findSelectedVehicle(state);

  return (
    <Screen scroll>
      <AppText variant="display" weight="bold">
        {t('home.title')}
      </AppText>

      {state.kind === 'loading' ? <ActivityIndicator /> : null}

      {state.kind !== 'loading' && vehicle ? (
        <Surface>
          <AppText variant="caption" tone="secondary" weight="medium">
            {t('home.currentVehicle')}
          </AppText>
          <AppText variant="title" weight="semibold">
            {vehicle.make} {vehicle.model}
          </AppText>
          <AppText variant="body" tone="secondary">
            {vehicle.year}
            {vehicle.nickname ? ` · ${vehicle.nickname}` : ''}
          </AppText>
        </Surface>
      ) : null}

      {state.kind !== 'loading' && !vehicle ? (
        <Surface>
          <EmptyState title={t('home.noVehicleTitle')} body={t('home.noVehicleBody')}>
            <Button
              label={t('home.openGarage')}
              variant="secondary"
              onPress={() => router.navigate('/garage')}
            />
          </EmptyState>
        </Surface>
      ) : null}

      <ConnectionStatusCard state={initialConnectionState} />

      {/* Telemetry is never fabricated: with no adapter, the values are explicitly unavailable. */}
      <View style={{ gap: spacing.xs }}>
        <Surface>
          <EmptyState title={t('home.liveUnavailableTitle')} body={t('home.liveUnavailableBody')} />
        </Surface>
      </View>
    </Screen>
  );
}
