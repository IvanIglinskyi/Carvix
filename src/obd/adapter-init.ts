/**
 * ELM327 initialization. Each step must be confirmed by the adapter before the next one is sent.
 * Clones differ, so an unexpected answer stops the sequence with the failing command named.
 */
import type { CommandResult, ObdCommandClient } from './command-client';

export interface AdapterInitOptions {
  /** true = CAN headers on (ATH1), false = off (ATH0). Must match how replies are parsed. */
  readonly headers: boolean;
}

export type InitExpectation = 'ok' | 'banner';

export interface InitStep {
  readonly command: string;
  readonly expect: InitExpectation;
}

/** Reset, echo off, linefeeds off, spaces off, headers per options, automatic protocol. */
export function initSequence(options: AdapterInitOptions): readonly InitStep[] {
  return [
    { command: 'ATZ', expect: 'banner' },
    { command: 'ATE0', expect: 'ok' },
    { command: 'ATL0', expect: 'ok' },
    { command: 'ATS0', expect: 'ok' },
    { command: options.headers ? 'ATH1' : 'ATH0', expect: 'ok' },
    { command: 'ATSP0', expect: 'ok' },
  ];
}

export type InitResult =
  | { readonly ok: true; readonly identity: string }
  | {
      readonly ok: false;
      readonly command: string;
      readonly reason: 'no-response' | 'unexpected-reply' | 'adapter-error';
    };

function matchesExpectation(result: Extract<CommandResult, { ok: true }>, expect: InitExpectation) {
  if (result.response.kind !== 'data') return false;
  const lines = result.response.lines;
  if (expect === 'ok') return lines.includes('OK');
  return lines.some((line) => line.startsWith('ELM327'));
}

/**
 * Runs the initialization sequence. Returns the adapter banner (e.g. "ELM327V1.5") on success.
 * The banner is kept so the adapter model can be recorded in the compatibility log.
 */
export async function initializeAdapter(
  client: ObdCommandClient,
  options: AdapterInitOptions,
): Promise<InitResult> {
  let identity = '';
  for (const step of initSequence(options)) {
    const result = await client.send(step.command);
    if (!result.ok) return { ok: false, command: step.command, reason: 'no-response' };
    if (result.response.kind !== 'data') {
      return { ok: false, command: step.command, reason: 'adapter-error' };
    }
    if (!matchesExpectation(result, step.expect)) {
      return { ok: false, command: step.command, reason: 'unexpected-reply' };
    }
    if (step.expect === 'banner') {
      identity = result.response.lines.find((line) => line.startsWith('ELM327')) ?? '';
    }
  }
  return { ok: true, identity };
}
