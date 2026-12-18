import { useFocusEffect } from 'expo-router';
import * as Crypto from 'expo-crypto';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { createSqliteVehicleRepository } from '@/data/sqlite-vehicle-repository';
import { useDatabase } from '@/db/DatabaseProvider';
import type { Vehicle, VehicleRepository } from '@/domain/vehicle';

const systemOptions = {
  newId: () => Crypto.randomUUID(),
  now: () => Date.now(),
};

/** Repository bound to the opened database. Stable for the lifetime of the database. */
export function useVehicleRepository(): VehicleRepository {
  const db = useDatabase();
  return useMemo(() => createSqliteVehicleRepository(db, systemOptions), [db]);
}

export type GarageState =
  | { readonly kind: 'loading' }
  | { readonly kind: 'error' }
  | { readonly kind: 'ready'; readonly vehicles: Vehicle[]; readonly selectedId: string | null };

export interface GarageController {
  readonly state: GarageState;
  reload(): void;
  select(id: string): Promise<void>;
  remove(id: string): Promise<void>;
}

async function loadGarage(repository: VehicleRepository) {
  const [vehicles, selectedId] = await Promise.all([repository.list(), repository.getSelectedId()]);
  return { vehicles, selectedId };
}

/**
 * Garage list plus selection. Writes go through the repository, then reload the list,
 * so the UI always reflects what is actually persisted.
 */
export function useGarage(): GarageController {
  const repository = useVehicleRepository();
  const [state, setState] = useState<GarageState>({ kind: 'loading' });
  const [revision, setRevision] = useState(0);

  useEffect(() => {
    let active = true;
    loadGarage(repository).then(
      (snapshot) => {
        if (active) setState({ kind: 'ready', ...snapshot });
      },
      () => {
        if (active) setState({ kind: 'error' });
      },
    );
    return () => {
      active = false;
    };
  }, [repository, revision]);

  const reload = useCallback(() => setRevision((n) => n + 1), []);

  // Tabs stay mounted, so refresh whenever the screen regains focus (e.g. after editing a vehicle).
  useFocusEffect(
    useCallback(() => {
      reload();
    }, [reload]),
  );

  const select = useCallback(
    async (id: string) => {
      await repository.setSelectedId(id);
      reload();
    },
    [repository, reload],
  );

  const remove = useCallback(
    async (id: string) => {
      await repository.remove(id);
      reload();
    },
    [repository, reload],
  );

  return { state, reload, select, remove };
}

/** The vehicle chosen in the garage, or null. Pure lookup over the loaded list. */
export function findSelectedVehicle(state: GarageState): Vehicle | null {
  if (state.kind !== 'ready' || state.selectedId === null) return null;
  return state.vehicles.find((v) => v.id === state.selectedId) ?? null;
}
