/**
 * Mode 01 PID catalog and decoders. Narrow on purpose: only PIDs that are standard SAE J1979
 * and have fixtures. Values follow the published formulas. Unknown PIDs are never decoded.
 */
import type { Unit } from '@/domain/telemetry';

export interface PidDefinition {
  readonly pid: number;
  readonly name: string;
  readonly unit: Unit;
  /** Number of data bytes (A, B, ...) after the PID byte. */
  readonly dataBytes: 1 | 2;
  decode(data: readonly number[]): number;
}

const A = (d: readonly number[]) => d[0] ?? 0;
const AB = (d: readonly number[]) => ((d[0] ?? 0) << 8) | (d[1] ?? 0);

export const PID_CATALOG: readonly PidDefinition[] = [
  {
    pid: 0x04,
    name: 'Engine load',
    unit: '%',
    dataBytes: 1,
    decode: (d) => (A(d) * 100) / 255,
  },
  {
    pid: 0x05,
    name: 'Coolant temperature',
    unit: '°C',
    dataBytes: 1,
    decode: (d) => A(d) - 40,
  },
  {
    pid: 0x0c,
    name: 'Engine speed',
    unit: 'rpm',
    dataBytes: 2,
    decode: (d) => AB(d) / 4,
  },
  {
    pid: 0x0d,
    name: 'Vehicle speed',
    unit: 'km/h',
    dataBytes: 1,
    decode: (d) => A(d),
  },
  {
    pid: 0x0f,
    name: 'Intake air temperature',
    unit: '°C',
    dataBytes: 1,
    decode: (d) => A(d) - 40,
  },
  {
    pid: 0x10,
    name: 'Mass air flow',
    unit: 'g/s',
    dataBytes: 2,
    decode: (d) => AB(d) / 100,
  },
  {
    pid: 0x11,
    name: 'Throttle position',
    unit: '%',
    dataBytes: 1,
    decode: (d) => (A(d) * 100) / 255,
  },
  {
    pid: 0x2f,
    name: 'Fuel tank level',
    unit: '%',
    dataBytes: 1,
    decode: (d) => (A(d) * 100) / 255,
  },
  {
    pid: 0x42,
    name: 'Control module voltage',
    unit: 'V',
    dataBytes: 2,
    decode: (d) => AB(d) / 1000,
  },
];

export function findPid(pid: number): PidDefinition | undefined {
  return PID_CATALOG.find((p) => p.pid === pid);
}

/** Parses a hex string such as "410C1AF8" into bytes. Returns null if malformed. */
export function hexToBytes(hex: string): number[] | null {
  if (!/^(?:[0-9A-Fa-f]{2})*$/.test(hex)) return null;
  const bytes: number[] = [];
  for (let i = 0; i < hex.length; i += 2) {
    bytes.push(Number.parseInt(hex.slice(i, i + 2), 16));
  }
  return bytes;
}

export type Mode01Decode =
  | { readonly ok: true; readonly value: number }
  | { readonly ok: false; readonly reason: 'not-mode01' | 'pid-mismatch' | 'too-short' };

/**
 * Decodes a mode 01 response payload: [0x41, pid, ...data].
 * The PID must match the request; otherwise the response is not for this question.
 */
export function decodeMode01(payload: readonly number[], definition: PidDefinition): Mode01Decode {
  if (payload[0] !== 0x41) return { ok: false, reason: 'not-mode01' };
  if (payload[1] !== definition.pid) return { ok: false, reason: 'pid-mismatch' };
  const data = payload.slice(2, 2 + definition.dataBytes);
  if (data.length < definition.dataBytes) return { ok: false, reason: 'too-short' };
  return { ok: true, value: definition.decode(data) };
}

/** Supported-PID bitmaps: 0x00 covers PIDs 01–20, 0x20 covers 21–40, and so on. */
export interface SupportedPidsBlock {
  readonly pids: readonly number[];
  /** Last bit of the block: whether the next bitmap (base + 0x20) must be queried. */
  readonly nextBlockSupported: boolean;
}

export function parseSupportedPids(
  payload: readonly number[],
  base: number,
): SupportedPidsBlock | null {
  if (payload[0] !== 0x41 || payload[1] !== base || payload.length < 6) return null;
  const bitmap = payload.slice(2, 6);
  const pids: number[] = [];
  for (let byteIndex = 0; byteIndex < 4; byteIndex++) {
    for (let bit = 0; bit < 8; bit++) {
      const set = ((bitmap[byteIndex] ?? 0) & (0x80 >> bit)) !== 0;
      if (set) pids.push(base + byteIndex * 8 + bit + 1);
    }
  }
  return { pids, nextBlockSupported: ((bitmap[3] ?? 0) & 0x01) !== 0 };
}
