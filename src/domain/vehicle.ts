/**
 * Vehicle profile: domain types, input validation and the repository contract.
 * Pure TypeScript. No React, no SQLite.
 */

export const MAX_TEXT_LENGTH = 40;
export const MIN_VEHICLE_YEAR = 1950;
/** ISO 3779 VIN: 17 characters, no I, O or Q. */
export const VIN_PATTERN = /^[A-HJ-NPR-Z0-9]{17}$/;

export interface Vehicle {
  readonly id: string;
  readonly make: string;
  readonly model: string;
  readonly year: number;
  readonly nickname: string | null;
  readonly vin: string | null;
  readonly createdAt: number;
  readonly updatedAt: number;
}

/** Validated, normalized fields ready to persist. */
export interface VehicleDraft {
  readonly make: string;
  readonly model: string;
  readonly year: number;
  readonly nickname: string | null;
  readonly vin: string | null;
}

/** Raw values as typed by the user. */
export interface VehicleRawInput {
  readonly make: string;
  readonly model: string;
  readonly year: string;
  readonly nickname: string;
  readonly vin: string;
}

export type VehicleField = keyof VehicleRawInput;
export type VehicleValidationKey = 'required' | 'tooLong' | 'yearInvalid' | 'vinInvalid';

export type VehicleValidationResult =
  | { readonly ok: true; readonly value: VehicleDraft }
  | { readonly ok: false; readonly errors: Partial<Record<VehicleField, VehicleValidationKey>> };

export function validateVehicleInput(
  raw: VehicleRawInput,
  currentYear: number,
): VehicleValidationResult {
  const errors: Partial<Record<VehicleField, VehicleValidationKey>> = {};

  const make = raw.make.trim();
  if (!make) errors.make = 'required';
  else if (make.length > MAX_TEXT_LENGTH) errors.make = 'tooLong';

  const model = raw.model.trim();
  if (!model) errors.model = 'required';
  else if (model.length > MAX_TEXT_LENGTH) errors.model = 'tooLong';

  const yearText = raw.year.trim();
  const year = Number(yearText);
  if (!/^\d{4}$/.test(yearText) || year < MIN_VEHICLE_YEAR || year > currentYear + 1) {
    errors.year = 'yearInvalid';
  }

  const nickname = raw.nickname.trim() || null;
  if (nickname !== null && nickname.length > MAX_TEXT_LENGTH) errors.nickname = 'tooLong';

  const vin = raw.vin.replace(/\s+/g, '').toUpperCase() || null;
  if (vin !== null && !VIN_PATTERN.test(vin)) errors.vin = 'vinInvalid';

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }
  return { ok: true, value: { make, model, year, nickname, vin } };
}

export interface VehicleRepository {
  list(): Promise<Vehicle[]>;
  findById(id: string): Promise<Vehicle | null>;
  create(draft: VehicleDraft): Promise<Vehicle>;
  /** Returns null when no vehicle has this id. */
  update(id: string, draft: VehicleDraft): Promise<Vehicle | null>;
  /** Removes the vehicle and clears the selection if it pointed to it. */
  remove(id: string): Promise<void>;
  getSelectedId(): Promise<string | null>;
  setSelectedId(id: string | null): Promise<void>;
}

/** Thrown when a VIN is already used by another vehicle. */
export class DuplicateVinError extends Error {
  constructor() {
    super('A vehicle with this VIN already exists');
    this.name = 'DuplicateVinError';
  }
}
