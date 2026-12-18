import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import { Alert, ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Screen } from '@/components/Screen';
import { StatusPill } from '@/components/StatusPill';
import { Surface } from '@/components/Surface';
import type { Vehicle } from '@/domain/vehicle';
import { colors, spacing } from '@/theme/tokens';
import { useGarage } from './use-garage';

export function GarageScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { state, reload, select, remove } = useGarage();

  const confirmDelete = (vehicle: Vehicle) => {
    Alert.alert(t('garage.deleteTitle'), t('garage.deleteBody'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('garage.delete'),
        style: 'destructive',
        onPress: () => {
          void remove(vehicle.id);
        },
      },
    ]);
  };

  return (
    <Screen scroll>
      <View style={styles.header}>
        <AppText variant="display" weight="bold">
          {t('garage.title')}
        </AppText>
        <Button label={t('garage.add')} onPress={() => router.push('/vehicle/new')} />
      </View>

      {state.kind === 'loading' ? <ActivityIndicator color={colors.accent} /> : null}

      {state.kind === 'error' ? (
        <ErrorState
          title={t('garage.loadError')}
          message={t('common.databaseErrorBody')}
          onRetry={reload}
        />
      ) : null}

      {state.kind === 'ready' && state.vehicles.length === 0 ? (
        <Surface>
          <EmptyState title={t('garage.emptyTitle')} body={t('garage.emptyBody')} />
        </Surface>
      ) : null}

      {state.kind === 'ready'
        ? state.vehicles.map((vehicle) => {
            const selected = vehicle.id === state.selectedId;
            return (
              <Surface key={vehicle.id} accessibilityLabel={describe(vehicle)}>
                <View style={styles.cardHeader}>
                  <View style={styles.cardTitle}>
                    <AppText variant="bodyLarge" weight="semibold">
                      {vehicle.make} {vehicle.model}
                    </AppText>
                    <AppText variant="body" tone="secondary">
                      {vehicle.year}
                      {vehicle.nickname ? ` · ${vehicle.nickname}` : ''}
                    </AppText>
                  </View>
                  {selected ? <StatusPill label={t('garage.selected')} tone="ok" /> : null}
                </View>

                <View style={styles.actions}>
                  <View style={styles.action}>
                    <Button
                      label={t('garage.select')}
                      variant="secondary"
                      disabled={selected}
                      onPress={() => void select(vehicle.id)}
                    />
                  </View>
                  <Button
                    label={t('garage.edit')}
                    variant="secondary"
                    onPress={() => router.push(`/vehicle/${vehicle.id}`)}
                  />
                  <Button
                    label={t('garage.delete')}
                    variant="secondary"
                    onPress={() => confirmDelete(vehicle)}
                  />
                </View>
              </Surface>
            );
          })
        : null}
    </Screen>
  );
}

function describe(vehicle: Vehicle): string {
  return `${vehicle.make} ${vehicle.model} ${vehicle.year}`;
}

const styles = StyleSheet.create({
  header: { gap: spacing.md },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm },
  cardTitle: { flex: 1, gap: spacing.xxs },
  actions: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.sm, flexWrap: 'wrap' },
  action: { flexGrow: 1 },
});
