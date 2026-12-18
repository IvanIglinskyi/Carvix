import type { UnavailableReason } from '@/domain/telemetry';
import type { ObdCommandClient } from './command-client';
import { readDtcs, type ReaderOptions } from './readers';

/** Result of a full scan: stored (mode 03) and pending (mode 07) codes. */
export type DtcScanState =
  | { readonly kind: 'not-scanned' }
  | {
      readonly kind: 'ok';
      readonly stored: readonly string[];
      readonly pending: readonly string[];
      readonly scannedAt: number;
    }
  | {
      readonly kind: 'error';
      readonly reason: UnavailableReason | 'multi-frame-error' | 'malformed';
    };

/**
 * Reads stored and pending codes. If either read fails, the whole scan fails:
 * showing only one of the two lists would look like a complete answer when it is not.
 */
export async function scanDtcs(
  client: ObdCommandClient,
  options: ReaderOptions,
): Promise<DtcScanState> {
  const stored = await readDtcs(client, '03', options);
  if (!stored.ok) return { kind: 'error', reason: stored.reason };

  const pending = await readDtcs(client, '07', options);
  if (!pending.ok) return { kind: 'error', reason: pending.reason };

  return {
    kind: 'ok',
    stored: stored.codes,
    pending: pending.codes,
    scannedAt: options.now(),
  };
}
