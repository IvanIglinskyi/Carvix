/**
 * Use cases on top of the command client: read one PID, detect supported PIDs, read DTCs.
 * Each returns explicit statuses. Nothing here invents a value.
 */
import type { Reading, UnavailableReason } from '@/domain/telemetry';
import { type CommandResult, type ObdCommandClient } from './command-client';
import type { ElmResponse } from './elm-response';
import { parseCanLine, reassembleIsoTp, selectFirstResponder } from './can-frames';
import { decodeDtcResponse } from './dtc';
import { decodeMode01, findPid, parseSupportedPids } from './pids';

export interface ReaderOptions {
  /** True when the adapter prints CAN headers (ATH1). Default false (ATH0). */
  readonly headers?: boolean;
  readonly now: () => number;
}

function unavailableFromResult(result: Extract<CommandResult, { ok: false }>): UnavailableReason {
  return result.reason === 'timeout' ? 'timeout' : 'transport-error';
}

function unavailableFromElm(response: Exclude<ElmResponse, { kind: 'data' }>): UnavailableReason {
  switch (response.kind) {
    case 'no-data':
      return 'no-data';
    case 'bus-error':
      return 'bus-error';
    case 'interrupted':
      return 'interrupted';
    case 'unknown-command':
    case 'adapter-error':
      return 'adapter-error';
  }
}

function pidLabel(pid: number): string {
  return `PID ${pid.toString(16).toUpperCase().padStart(2, '0')}`;
}

/**
 * Reads one mode 01 PID.
 * @param supported when given, a PID outside this set is reported as unsupported without a request.
 */
export async function readPid(
  client: ObdCommandClient,
  pid: number,
  options: ReaderOptions,
  supported?: ReadonlySet<number>,
): Promise<Reading> {
  const definition = findPid(pid);
  const name = definition?.name ?? pidLabel(pid);
  if (!definition) return { kind: 'unavailable', name, reason: 'not-requested' };
  if (supported && !supported.has(pid)) {
    return { kind: 'unsupported', name, reason: 'not-reported-by-ecu' };
  }

  const command = `01${pid.toString(16).toUpperCase().padStart(2, '0')}`;
  const result = await client.send(command);
  if (!result.ok) return { kind: 'unavailable', name, reason: unavailableFromResult(result) };
  if (result.response.kind !== 'data') {
    return { kind: 'unavailable', name, reason: unavailableFromElm(result.response) };
  }
  if (result.response.lines.length === 0) return { kind: 'unavailable', name, reason: 'no-data' };

  // Accept the first line that decodes to this PID. Other lines may come from other ECUs.
  for (const line of result.response.lines) {
    const payload = parseCanLine(line, options.headers ?? false)?.bytes;
    if (!payload) continue;
    const decoded = decodeMode01(payload, definition);
    if (decoded.ok) {
      return {
        kind: 'valid',
        name: definition.name,
        value: decoded.value,
        unit: definition.unit,
        timestamp: options.now(),
        source: 'obd',
      };
    }
  }
  return { kind: 'unavailable', name, reason: 'malformed' };
}

export type SupportedPidsResult =
  | { readonly ok: true; readonly pids: ReadonlySet<number> }
  | { readonly ok: false; readonly reason: UnavailableReason };

/** Queries the 0x00, 0x20, 0x40, ... bitmaps and follows them while the ECU says the next block exists. */
export async function detectSupportedPids(
  client: ObdCommandClient,
  options: ReaderOptions,
): Promise<SupportedPidsResult> {
  const pids = new Set<number>();
  for (let base = 0x00; base <= 0xe0; base += 0x20) {
    const command = `01${base.toString(16).toUpperCase().padStart(2, '0')}`;
    const result = await client.send(command);
    if (!result.ok) return { ok: false, reason: unavailableFromResult(result) };
    if (result.response.kind !== 'data') {
      return { ok: false, reason: unavailableFromElm(result.response) };
    }

    let block = null;
    for (const line of result.response.lines) {
      const payload = parseCanLine(line, options.headers ?? false)?.bytes;
      if (!payload) continue;
      block = parseSupportedPids(payload, base);
      if (block) break;
    }
    if (!block) return { ok: false, reason: 'malformed' };

    for (const pid of block.pids) pids.add(pid);
    if (!block.nextBlockSupported) break;
  }
  return { ok: true, pids };
}

export type DtcReadResult =
  | { readonly ok: true; readonly codes: readonly string[] }
  | { readonly ok: false; readonly reason: UnavailableReason | 'multi-frame-error' | 'malformed' };

/**
 * Reads stored (03) or pending (07) codes.
 * An ECU that has no codes answers NO DATA; that is reported as an empty, successful list.
 */
export async function readDtcs(
  client: ObdCommandClient,
  mode: '03' | '07',
  options: ReaderOptions,
): Promise<DtcReadResult> {
  const result = await client.send(mode);
  if (!result.ok) return { ok: false, reason: unavailableFromResult(result) };
  if (result.response.kind === 'no-data') return { ok: true, codes: [] };
  if (result.response.kind !== 'data') {
    return { ok: false, reason: unavailableFromElm(result.response) };
  }

  const responder = selectFirstResponder(result.response.lines, options.headers ?? false);
  if (!responder) return { ok: false, reason: 'malformed' };

  const message = reassembleIsoTp(responder.frames);
  if (message.kind === 'error') return { ok: false, reason: 'multi-frame-error' };

  const decoded = decodeDtcResponse(message.payload, mode);
  return decoded.ok ? { ok: true, codes: decoded.codes } : { ok: false, reason: 'malformed' };
}
