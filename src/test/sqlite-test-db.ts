/// <reference types="node" />
import { DatabaseSync } from 'node:sqlite';

import type { SqlExecutor, SqlParam } from '@/data/sqlite-vehicle-repository';
import type { MigrationDriver } from '@/db/migration-runner';

/**
 * Real SQLite (Node's built-in `node:sqlite`) for tests. Native expo-sqlite cannot run under Jest,
 * but the SQL and constraints tested here are the same ones the app executes on device.
 */
export interface TestDatabase {
  readonly executor: SqlExecutor;
  readonly migrationDriver: MigrationDriver;
  /** Executes one or more statements with no parameters (like expo-sqlite's execAsync). */
  exec(sql: string): void;
  close(): void;
}

export function openTestDatabase(): TestDatabase {
  const raw = new DatabaseSync(':memory:');

  const executor: SqlExecutor = {
    async getAllAsync<T>(sql: string, params: SqlParam[] = []) {
      return raw.prepare(sql).all(...params) as unknown as T[];
    },
    async getFirstAsync<T>(sql: string, params: SqlParam[] = []) {
      const row = raw.prepare(sql).get(...params);
      return (row ?? null) as T | null;
    },
    async runAsync(sql: string, params: SqlParam[] = []) {
      return raw.prepare(sql).run(...params);
    },
    async withTransactionAsync(work: () => Promise<void>) {
      raw.exec('BEGIN');
      try {
        await work();
        raw.exec('COMMIT');
      } catch (error) {
        raw.exec('ROLLBACK');
        throw error;
      }
    },
  };

  const migrationDriver: MigrationDriver = {
    async getUserVersion() {
      const row = raw.prepare('PRAGMA user_version').get() as { user_version: number };
      return row.user_version;
    },
    async runInTransaction(work) {
      await executor.withTransactionAsync(work);
    },
    async execute(sql) {
      raw.exec(sql);
    },
    async setUserVersion(version) {
      raw.exec(`PRAGMA user_version = ${Math.trunc(version)}`);
    },
  };

  return {
    executor,
    migrationDriver,
    exec: (sql: string) => raw.exec(sql),
    close: () => raw.close(),
  };
}
