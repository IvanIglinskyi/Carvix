import { migrations } from './migrations';
import {
  assertValidMigrations,
  type Migration,
  type MigrationDriver,
  MigrationError,
  runMigrations,
} from './migration-runner';

/** In-memory driver with transactional rollback, so tests exercise the real runner logic. */
function createFakeDriver(initialVersion = 0) {
  const state = { version: initialVersion, tables: [] as string[], executed: [] as string[] };
  const driver: MigrationDriver = {
    getUserVersion: async () => state.version,
    runInTransaction: async (work) => {
      const snapshot = { ...state, tables: [...state.tables], executed: [...state.executed] };
      try {
        await work();
      } catch (error) {
        Object.assign(state, snapshot);
        throw error;
      }
    },
    execute: async (sql) => {
      if (sql.includes('FAIL')) throw new Error('syntax error near FAIL');
      state.executed.push(sql);
      const match = /CREATE TABLE IF NOT EXISTS (\w+)/.exec(sql);
      if (match?.[1] && !state.tables.includes(match[1])) state.tables.push(match[1]);
    },
    setUserVersion: async (version) => {
      state.version = version;
    },
  };
  return { driver, state };
}

const v1: Migration = {
  version: 1,
  name: '0001_first',
  statements: ['CREATE TABLE IF NOT EXISTS alpha (id INTEGER)'],
};
const v2: Migration = {
  version: 2,
  name: '0002_second',
  statements: ['CREATE TABLE IF NOT EXISTS beta (id INTEGER)'],
};

describe('runMigrations', () => {
  it('applies every migration on a fresh database and records the version', async () => {
    const { driver, state } = createFakeDriver(0);

    const result = await runMigrations(driver, [v1, v2]);

    expect(result).toBe(2);
    expect(state.version).toBe(2);
    expect(state.tables).toEqual(['alpha', 'beta']);
  });

  it('applies only pending migrations', async () => {
    const { driver, state } = createFakeDriver(1);

    await runMigrations(driver, [v1, v2]);

    expect(state.tables).toEqual(['beta']);
    expect(state.version).toBe(2);
  });

  it('is idempotent when run again', async () => {
    const { driver, state } = createFakeDriver(0);
    await runMigrations(driver, [v1, v2]);
    const executedAfterFirstRun = state.executed.length;

    await runMigrations(driver, [v1, v2]);

    expect(state.executed).toHaveLength(executedAfterFirstRun);
  });

  it('rolls back a failing migration and keeps the previous version', async () => {
    const { driver, state } = createFakeDriver(1);
    const broken: Migration = {
      version: 2,
      name: '0002_broken',
      statements: ['CREATE TABLE IF NOT EXISTS gamma (id INTEGER)', 'FAIL THIS STATEMENT'],
    };

    await expect(runMigrations(driver, [v1, broken])).rejects.toBeInstanceOf(MigrationError);

    expect(state.version).toBe(1);
    expect(state.tables).not.toContain('gamma');
  });

  it('refuses to run when the database is newer than the app', async () => {
    const { driver } = createFakeDriver(5);

    await expect(runMigrations(driver, [v1, v2])).rejects.toThrow(/newer than this app/);
  });

  it('returns 0 and does nothing when there are no migrations', async () => {
    const { driver, state } = createFakeDriver(0);

    await expect(runMigrations(driver, [])).resolves.toBe(0);
    expect(state.executed).toEqual([]);
  });
});

describe('assertValidMigrations', () => {
  it('rejects duplicate versions', () => {
    expect(() => assertValidMigrations([v1, { ...v2, version: 1 }])).toThrow(/Duplicate/);
  });

  it('rejects out-of-order versions', () => {
    expect(() => assertValidMigrations([v2, v1])).toThrow(/sorted ascending/);
  });

  it('rejects non-positive or non-integer versions', () => {
    expect(() => assertValidMigrations([{ ...v1, version: 0 }])).toThrow(/Invalid migration/);
    expect(() => assertValidMigrations([{ ...v1, version: 1.5 }])).toThrow(/Invalid migration/);
  });

  it('accepts the shipped migration list', () => {
    expect(() => assertValidMigrations(migrations)).not.toThrow();
  });
});
