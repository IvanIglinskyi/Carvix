import { DuplicateVinError, type VehicleDraft } from '@/domain/vehicle';
import { migrations } from '@/db/migrations';
import { runMigrations } from '@/db/migration-runner';
import { openTestDatabase, type TestDatabase } from '@/test/sqlite-test-db';
import { createSqliteVehicleRepository } from './sqlite-vehicle-repository';

const draft = (overrides: Partial<VehicleDraft> = {}): VehicleDraft => ({
  make: 'Toyota',
  model: 'Camry',
  year: 2019,
  nickname: null,
  vin: null,
  ...overrides,
});

describe('sqlite vehicle repository (real SQLite)', () => {
  let testDb: TestDatabase;
  let counter: number;
  let clock: number;

  const repo = () =>
    createSqliteVehicleRepository(testDb.executor, {
      newId: () => `id-${++counter}`,
      now: () => clock,
    });

  beforeEach(async () => {
    testDb = openTestDatabase();
    counter = 0;
    clock = 1_000;
    await runMigrations(testDb.migrationDriver, migrations);
  });

  afterEach(() => {
    testDb.close();
  });

  it('creates and lists vehicles in creation order', async () => {
    const r = repo();
    const first = await r.create(draft({ model: 'Camry' }));
    clock = 2_000;
    const second = await r.create(draft({ model: 'Corolla' }));

    const listed = await r.list();

    expect(listed.map((v) => v.id)).toEqual([first.id, second.id]);
    expect(listed[0]).toEqual({
      id: 'id-1',
      make: 'Toyota',
      model: 'Camry',
      year: 2019,
      nickname: null,
      vin: null,
      createdAt: 1_000,
      updatedAt: 1_000,
    });
  });

  it('updates a vehicle and bumps updatedAt but keeps createdAt', async () => {
    const r = repo();
    const created = await r.create(draft());
    clock = 5_000;

    const updated = await r.update(created.id, draft({ nickname: 'Work car', year: 2020 }));

    expect(updated).toMatchObject({
      id: created.id,
      nickname: 'Work car',
      year: 2020,
      createdAt: 1_000,
      updatedAt: 5_000,
    });
    expect(await r.findById(created.id)).toEqual(updated);
  });

  it('returns null when updating a missing vehicle', async () => {
    expect(await repo().update('missing', draft())).toBeNull();
  });

  it('rejects a duplicate VIN with a domain error', async () => {
    const r = repo();
    await r.create(draft({ vin: '1HGCM82633A004352' }));

    await expect(r.create(draft({ vin: '1HGCM82633A004352' }))).rejects.toBeInstanceOf(
      DuplicateVinError,
    );
  });

  it('allows many vehicles without a VIN', async () => {
    const r = repo();
    await r.create(draft());
    await r.create(draft());

    expect(await r.list()).toHaveLength(2);
  });

  it('removes a vehicle and clears the selection if it was selected', async () => {
    const r = repo();
    const car = await r.create(draft());
    await r.setSelectedId(car.id);

    await r.remove(car.id);

    expect(await r.findById(car.id)).toBeNull();
    expect(await r.getSelectedId()).toBeNull();
  });

  it('keeps the selection when a different vehicle is removed', async () => {
    const r = repo();
    const keep = await r.create(draft());
    const other = await r.create(draft());
    await r.setSelectedId(keep.id);

    await r.remove(other.id);

    expect(await r.getSelectedId()).toBe(keep.id);
  });

  it('stores one selection and can clear it', async () => {
    const r = repo();
    const a = await r.create(draft());
    const b = await r.create(draft());

    await r.setSelectedId(a.id);
    await r.setSelectedId(b.id);
    expect(await r.getSelectedId()).toBe(b.id);

    await r.setSelectedId(null);
    expect(await r.getSelectedId()).toBeNull();
  });
});
