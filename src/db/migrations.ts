import type { Migration } from './migration-runner';

/**
 * Append-only list. Never edit a shipped migration; add a new one with the next version.
 */
export const migrations: readonly Migration[] = [
  {
    version: 1,
    name: '0001_baseline',
    statements: [
      `CREATE TABLE IF NOT EXISTS app_meta (
         key TEXT PRIMARY KEY NOT NULL,
         value TEXT NOT NULL
       )`,
    ],
  },
  {
    version: 2,
    name: '0002_vehicles',
    statements: [
      `CREATE TABLE IF NOT EXISTS vehicles (
         id TEXT PRIMARY KEY NOT NULL,
         make TEXT NOT NULL,
         model TEXT NOT NULL,
         year INTEGER NOT NULL,
         nickname TEXT,
         vin TEXT,
         created_at INTEGER NOT NULL,
         updated_at INTEGER NOT NULL
       )`,
      // A VIN identifies one physical car, so it must be unique when present.
      `CREATE UNIQUE INDEX IF NOT EXISTS idx_vehicles_vin
         ON vehicles (vin) WHERE vin IS NOT NULL`,
    ],
  },
];
