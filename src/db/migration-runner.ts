/**
 * Versioned SQLite migrations. The schema version lives in PRAGMA user_version.
 * The runner is pure: it talks to an abstract driver so it can be tested without native code.
 */

export interface Migration {
  readonly version: number;
  readonly name: string;
  readonly statements: readonly string[];
}

export interface MigrationDriver {
  getUserVersion(): Promise<number>;
  /** Runs `work` inside a transaction. Must roll back and rethrow when `work` throws. */
  runInTransaction(work: () => Promise<void>): Promise<void>;
  execute(sql: string): Promise<void>;
  setUserVersion(version: number): Promise<void>;
}

export class MigrationError extends Error {
  constructor(
    readonly migration: Migration,
    cause: unknown,
  ) {
    super(
      `Migration ${migration.name} failed: ${cause instanceof Error ? cause.message : String(cause)}`,
    );
    this.name = 'MigrationError';
  }
}

export function assertValidMigrations(migrations: readonly Migration[]): void {
  const seen = new Set<number>();
  let previous = 0;
  for (const migration of migrations) {
    if (!Number.isInteger(migration.version) || migration.version <= 0) {
      throw new Error(`Invalid migration version for ${migration.name}`);
    }
    if (seen.has(migration.version)) {
      throw new Error(`Duplicate migration version ${migration.version}`);
    }
    if (migration.version <= previous) {
      throw new Error(`Migrations must be sorted ascending; ${migration.name} is out of order`);
    }
    seen.add(migration.version);
    previous = migration.version;
  }
}

/**
 * Applies every migration with version greater than the current user_version.
 * Each migration is atomic: its statements and the version bump commit together or not at all.
 * Returns the resulting schema version.
 */
export async function runMigrations(
  driver: MigrationDriver,
  migrations: readonly Migration[],
): Promise<number> {
  assertValidMigrations(migrations);

  const current = await driver.getUserVersion();
  const latest = migrations[migrations.length - 1]?.version ?? 0;
  if (current > latest) {
    throw new Error(
      `Database schema version ${current} is newer than this app supports (${latest}). Refusing to run.`,
    );
  }

  for (const migration of migrations) {
    if (migration.version <= current) continue;
    try {
      await driver.runInTransaction(async () => {
        for (const statement of migration.statements) {
          await driver.execute(statement);
        }
        await driver.setUserVersion(migration.version);
      });
    } catch (error) {
      throw new MigrationError(migration, error);
    }
  }

  return latest;
}
