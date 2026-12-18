/**
 * Telemetry values. Every reading carries its unit, timestamp and source.
 * Missing data is an explicit status, never a 0 or a guessed value.
 */

export type Unit = 'rpm' | 'km/h' | '°C' | 'V' | '%' | 'g/s';

export type UnavailableReason =
  | 'no-data' // ECU answered NO DATA
  | 'timeout'
  | 'bus-error'
  | 'adapter-error'
  | 'interrupted'
  | 'transport-error'
  | 'malformed' // response did not match the expected format
  | 'not-requested'; // caller did not ask for this PID

export type Reading =
  | {
      readonly kind: 'valid';
      readonly name: string;
      readonly value: number;
      readonly unit: Unit;
      readonly timestamp: number;
      readonly source: 'obd';
    }
  | { readonly kind: 'unsupported'; readonly name: string; readonly reason: 'not-reported-by-ecu' }
  | { readonly kind: 'unavailable'; readonly name: string; readonly reason: UnavailableReason };

export type Freshness = 'fresh' | 'stale';

/** A valid reading older than `maxAgeMs` is stale. Stale values must be labelled as such in the UI. */
export function freshness(
  reading: Extract<Reading, { kind: 'valid' }>,
  now: number,
  maxAgeMs: number,
): Freshness {
  return now - reading.timestamp > maxAgeMs ? 'stale' : 'fresh';
}
