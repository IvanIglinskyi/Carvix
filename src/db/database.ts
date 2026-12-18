import * as SQLite from 'expo-sqlite';

import { migrations } from './migrations';
import { type MigrationDriver, runMigrations } from './migration-runner';

const DATABASE_NAME = 'automind.db';

/** Adapts expo-sqlite to the MigrationDriver contract. */
export function createExpoMigrationDriver(db: SQLite.SQLiteDatabase): MigrationDriver {
  return {
    async getUserVersion() {
      const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
      return row?.user_version ?? 0;
    },
    runInTransaction(work) {
      return db.withTransactionAsync(work);
    },
    async execute(sql) {
      await db.execAsync(sql);
    },
    async setUserVersion(version) {
      // PRAGMA does not accept bound parameters; version is a trusted integer from our own list.
      await db.execAsync(`PRAGMA user_version = ${Math.trunc(version)}`);
    },
  };
}

let initPromise: Promise<SQLite.SQLiteDatabase> | undefined;

/**
 * Opens the database and applies pending migrations. Safe to call many times;
 * the same promise is shared. A failed init is cleared so a retry can happen.
 */
export function initDatabase(): Promise<SQLite.SQLiteDatabase> {
  initPromise ??= (async () => {
    const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
    await runMigrations(createExpoMigrationDriver(db), migrations);
    return db;
  })();
  initPromise.catch(() => {
    initPromise = undefined;
  });
  return initPromise;
}
