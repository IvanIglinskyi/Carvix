import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import type { Vehicle, VehicleDraft } from '@/domain/vehicle';
import { colors, spacing } from '@/theme/tokens';
import { useVehicleRepository } from './use-garage';
import { VehicleForm } from './VehicleForm';

type LoadState =
  { kind: 'loading' } | { kind: 'ready'; vehicle: Vehicle | null } | { kind: 'missing' };

export interface VehicleFormScreenProps {
  /** Route param: "new" to create, otherwise the vehicle id to edit. */
  id: string;
}

export function VehicleFormScreen({ id }: VehicleFormScreenProps) {
  const { t } = useTranslation();
  const router = useRouter();
  const repository = useVehicleRepository();
  const isNew = id === 'new';
  const [load, setLoad] = useState<LoadState>(
    isNew ? { kind: 'ready', vehicle: null } : { kind: 'loading' },
  );

  useEffect(() => {
    if (isNew) return;
    let active = true;
    repository.findById(id).then((vehicle) => {
      if (!active) return;
      setLoad(vehicle ? { kind: 'ready', vehicle } : { kind: 'missing' });
    });
    return () => {
      active = false;
    };
  }, [id, isNew, repository]);

  const save = async (draft: VehicleDraft) => {
    if (isNew) {
      const created = await repository.create(draft);
      // The first vehicle in an empty garage becomes the current one.
      if ((await repository.getSelectedId()) === null) {
        await repository.setSelectedId(created.id);
      }
    } else {
      const updated = await repository.update(id, draft);
      if (!updated) {
        setLoad({ kind: 'missing' });
        return;
      }
    }
    router.back();
  };

  return (
    <Screen scroll>
      {load.kind === 'loading' ? <ActivityIndicator color={colors.accent} /> : null}

      {load.kind === 'missing' ? (
        <Surface>
          <EmptyState title={t('garage.notFound')} />
        </Surface>
      ) : null}

      {load.kind === 'ready' ? (
        <View style={{ gap: spacing.lg }}>
          <AppText variant="title" weight="bold">
            {isNew ? t('vehicle.newTitle') : t('vehicle.editTitle')}
          </AppText>
          <VehicleForm initial={load.vehicle} onSubmit={save} onCancel={() => router.back()} />
        </View>
      ) : null}
    </Screen>
  );
}
