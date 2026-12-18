import {
  DuplicateVinError,
  type Vehicle,
  type VehicleDraft,
  type VehicleRepository,
} from '@/domain/vehicle';

/** Subset of expo-sqlite's API used here. Tests provide a real SQLite implementation of it. */
export interface SqlExecutor {
  getAllAsync<T>(sql: string, params: SqlParam[]): Promise<T[]>;
  getFirstAsync<T>(sql: string, params: SqlParam[]): Promise<T | null>;
  runAsync(sql: string, params: SqlParam[]): Promise<unknown>;
  withTransactionAsync(work: () => Promise<void>): Promise<void>;
}

export type SqlParam = string | number | null;

export interface VehicleRepositoryOptions {
  newId: () => string;
  now: () => number;
}

export const SELECTED_VEHICLE_KEY = 'selected_vehicle_id';

interface VehicleRow {
  id: string;
  make: string;
  model: string;
  year: number;
  nickname: string | null;
  vin: string | null;
  created_at: number;
  updated_at: number;
}

function toVehicle(row: VehicleRow): Vehicle {
  return {
    id: row.id,
    make: row.make,
    model: row.model,
    year: row.year,
    nickname: row.nickname,
    vin: row.vin,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function isUniqueViolation(error: unknown): boolean {
  // Duck-typed on purpose: errors from native drivers may not pass `instanceof Error`.
  const message =
    typeof error === 'object' && error !== null && 'message' in error ? error.message : undefined;
  return typeof message === 'string' && /UNIQUE constraint failed/i.test(message);
}

export function createSqliteVehicleRepository(
  db: SqlExecutor,
  options: VehicleRepositoryOptions,
): VehicleRepository {
  const findById = async (id: string): Promise<Vehicle | null> => {
    const row = await db.getFirstAsync<VehicleRow>('SELECT * FROM vehicles WHERE id = ?', [id]);
    return row ? toVehicle(row) : null;
  };

  return {
    async list() {
      const rows = await db.getAllAsync<VehicleRow>(
        'SELECT * FROM vehicles ORDER BY created_at ASC, id ASC',
        [],
      );
      return rows.map(toVehicle);
    },

    findById,

    async create(draft: VehicleDraft) {
      const id = options.newId();
      const now = options.now();
      try {
        await db.runAsync(
          `INSERT INTO vehicles (id, make, model, year, nickname, vin, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [id, draft.make, draft.model, draft.year, draft.nickname, draft.vin, now, now],
        );
      } catch (error) {
        if (isUniqueViolation(error)) throw new DuplicateVinError();
        throw error;
      }
      return {
        id,
        make: draft.make,
        model: draft.model,
        year: draft.year,
        nickname: draft.nickname,
        vin: draft.vin,
        createdAt: now,
        updatedAt: now,
      };
    },

    async update(id: string, draft: VehicleDraft) {
      const existing = await findById(id);
      if (!existing) return null;
      const now = options.now();
      try {
        await db.runAsync(
          `UPDATE vehicles SET make = ?, model = ?, year = ?, nickname = ?, vin = ?, updated_at = ?
           WHERE id = ?`,
          [draft.make, draft.model, draft.year, draft.nickname, draft.vin, now, id],
        );
      } catch (error) {
        if (isUniqueViolation(error)) throw new DuplicateVinError();
        throw error;
      }
      return { ...existing, ...draft, updatedAt: now };
    },

    async remove(id: string) {
      await db.withTransactionAsync(async () => {
        await db.runAsync('DELETE FROM vehicles WHERE id = ?', [id]);
        await db.runAsync('DELETE FROM app_meta WHERE key = ? AND value = ?', [
          SELECTED_VEHICLE_KEY,
          id,
        ]);
      });
    },

    async getSelectedId() {
      const row = await db.getFirstAsync<{ value: string }>(
        'SELECT value FROM app_meta WHERE key = ?',
        [SELECTED_VEHICLE_KEY],
      );
      return row?.value ?? null;
    },

    async setSelectedId(id: string | null) {
      if (id === null) {
        await db.runAsync('DELETE FROM app_meta WHERE key = ?', [SELECTED_VEHICLE_KEY]);
        return;
      }
      await db.runAsync(
        `INSERT INTO app_meta (key, value) VALUES (?, ?)
         ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
        [SELECTED_VEHICLE_KEY, id],
      );
    },
  };
}
