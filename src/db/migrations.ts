import type { Migration } from './migration-runner';

/**
 * Append-only list. Never edit a shipped migration; add a new one with the next version.
 * Milestone 0 has no domain tables. 0001 is a baseline that proves the runner end to end.
 * Domain tables (vehicles, etc.) arrive in Milestone 1.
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
];
