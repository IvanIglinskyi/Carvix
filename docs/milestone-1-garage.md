# Milestone 1 — Garage vertical slice

Status: implemented and verified by automated checks. Not verified on a device.

## What the user can do

- Add a vehicle: make, model, model year (required); nickname, VIN (optional).
- Edit a vehicle. Changes persist and the list refreshes on return.
- Select a vehicle as "current". The first vehicle added becomes current automatically.
- Delete a vehicle after a confirmation dialog. If it was current, the selection is cleared.
- Home shows the current vehicle. Live data is explicitly marked unavailable; no telemetry is fabricated.

## Rules enforced

- Validation (`src/domain/vehicle.ts`): required fields, year 1950 to next model year, text up to 40 characters, VIN 17 characters with no I, O or Q (normalized to upper case, spaces removed).
- A VIN is unique when present. The database enforces this with a partial unique index (migration `0002_vehicles`). The UI shows a specific message for a duplicate.
- VINs are not shown in the garage list.

## Architecture

- Domain: `src/domain/vehicle.ts` holds types, validation and the `VehicleRepository` contract. No React, no SQLite.
- Data: `src/data/sqlite-vehicle-repository.ts` implements the contract over an abstract SQL executor. `expo-sqlite` satisfies it.
- Feature: `src/features/garage/` has `use-garage.ts` (state, reload on focus), `VehicleForm.tsx`, `GarageScreen.tsx`, `VehicleFormScreen.tsx`.
- Routes: `src/app/(tabs)/garage.tsx`, `src/app/vehicle/[id].tsx` (modal; `new` creates).
- Selection is stored in `app_meta` (`selected_vehicle_id`).

## Tests (all passing)

- `src/domain/vehicle.test.ts`: validation rules, normalization, VIN rules.
- `src/data/sqlite-vehicle-repository.test.ts`: runs against **real SQLite** (Node's `node:sqlite`) with the shipped migrations. Covers create, update, remove, selection clearing, duplicate VIN.
- `src/features/garage/VehicleForm.test.tsx`: required errors, normalized submit, duplicate VIN message, prefill.
- `src/test/navigation.test.tsx`: five tabs; empty garage; add a vehicle through the real modal flow; it becomes "Selected".

Note: Jest prints an `ExperimentalWarning` for `node:sqlite`. It is test-only and harmless.

## Known limitations

- No vehicle edit from Home. Selection happens in the garage only.
- No photo, mileage or service history yet (later milestones).
- No device run yet. The SQLite behaviour on iOS and Android is exercised by expo-sqlite, not by the test suite.

## Next

- Milestone 2 — adapter transport spike. Needs a development build and a physical device.
