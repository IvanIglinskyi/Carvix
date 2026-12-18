/**
 * CAN line parsing and ISO 15765-2 (ISO-TP) reassembly.
 * Pure functions. The caller states whether the adapter prints CAN headers (ATH1) or not (ATH0),
 * because the same text can mean different things in each mode.
 */
import { hexToBytes } from './pids';

export interface CanLine {
  /** 3-hex-digit CAN identifier when headers are on, otherwise null. */
  readonly canId: string | null;
  readonly bytes: readonly number[];
}

/**
 * Parses one line from the ELM normalizer (spaces already removed, upper case).
 * Multi-frame index prefixes such as "0:" or "A:" are stripped.
 */
export function parseCanLine(line: string, headers: boolean): CanLine | null {
  const body = line.replace(/^[0-9A-F]:/i, '');
  if (headers) {
    if (body.length < 4) return null;
    const bytes = hexToBytes(body.slice(3));
    return bytes ? { canId: body.slice(0, 3), bytes } : null;
  }
  const bytes = hexToBytes(body);
  return bytes ? { canId: null, bytes } : null;
}

export interface ResponseFrames {
  readonly canId: string | null;
  readonly frames: readonly (readonly number[])[];
}

/**
 * Groups parsed lines by CAN identifier and keeps the first responder.
 * Functional requests can get replies from several ECUs; only one is followed here.
 * Returns null when no line is parseable.
 */
export function selectFirstResponder(
  lines: readonly string[],
  headers: boolean,
): ResponseFrames | null {
  const parsed = lines
    .map((line) => parseCanLine(line, headers))
    .filter((line): line is CanLine => line !== null);
  const first = parsed[0];
  if (!first) return null;
  const sameEcu = parsed.filter((line) => line.canId === first.canId);
  return { canId: first.canId, frames: sameEcu.map((line) => line.bytes) };
}

export type IsoTpResult =
  | { readonly kind: 'complete'; readonly payload: readonly number[] }
  | {
      readonly kind: 'error';
      readonly reason: 'no-frames' | 'bad-pci' | 'sequence' | 'truncated';
    };

/**
 * Reassembles one ISO-TP message from ordered frames.
 * - Single frame (PCI 0x0L): L data bytes.
 * - First frame (PCI 0x1L, LL) followed by consecutive frames (PCI 0x2N), sequence 1, 2, ... wrapping at 15.
 * Flow control is handled by the adapter; this function only interprets received frames.
 */
export function reassembleIsoTp(frames: readonly (readonly number[])[]): IsoTpResult {
  const first = frames[0];
  if (!first || first.length === 0) return { kind: 'error', reason: 'no-frames' };

  const pciType = (first[0] ?? 0) >> 4;

  if (pciType === 0x0) {
    const length = (first[0] ?? 0) & 0x0f;
    if (length === 0 || length > 7) return { kind: 'error', reason: 'bad-pci' };
    const payload = first.slice(1, 1 + length);
    return payload.length < length
      ? { kind: 'error', reason: 'truncated' }
      : { kind: 'complete', payload };
  }

  if (pciType === 0x1) {
    const total = (((first[0] ?? 0) & 0x0f) << 8) | (first[1] ?? 0);
    if (total <= 7) return { kind: 'error', reason: 'bad-pci' };
    const payload: number[] = first.slice(2, 8);
    let expectedSequence = 1;
    for (const frame of frames.slice(1)) {
      if (payload.length >= total) break;
      const pci = frame[0] ?? 0;
      if (pci >> 4 !== 0x2) return { kind: 'error', reason: 'bad-pci' };
      if ((pci & 0x0f) !== expectedSequence) return { kind: 'error', reason: 'sequence' };
      payload.push(...frame.slice(1));
      expectedSequence = (expectedSequence + 1) & 0x0f;
    }
    if (payload.length < total) return { kind: 'error', reason: 'truncated' };
    return { kind: 'complete', payload: payload.slice(0, total) };
  }

  return { kind: 'error', reason: 'bad-pci' };
}
