/**
 * Normalizes raw ELM327 text into a typed result. Pure: no I/O, no timers.
 * Real adapters differ (clones, echo on/off, line endings), so every rule here is covered by fixtures.
 */

export type ElmResponse =
  | { readonly kind: 'data'; readonly lines: readonly string[] }
  | { readonly kind: 'no-data' }
  | { readonly kind: 'unknown-command' }
  | { readonly kind: 'bus-error'; readonly message: string }
  | { readonly kind: 'adapter-error'; readonly message: string }
  | { readonly kind: 'interrupted' };

const BUS_ERROR_PATTERNS = [
  /^UNABLE TO CONNECT$/,
  /^BUS INIT/,
  /^BUS ERROR$/,
  /^CAN ERROR$/,
  /^DATA ERROR$/,
  /^BUFFER FULL$/,
  /^FB ERROR$/,
  /^LP ALERT$/,
  /^<DATA ERROR$/,
];

const IGNORED_LINES = new Set(['SEARCHING...', '']);

/** Splits on CR, LF and the '>' prompt, then trims each piece. */
function splitLines(raw: string): string[] {
  return raw
    .split(/[\r\n>]+/)
    .map((line) => line.trim())
    .filter((line) => !IGNORED_LINES.has(line));
}

/**
 * @param raw text received after writing `command` (may include echo, prompt and noise)
 * @param command the command that was written, without the trailing carriage return
 */
export function parseElmResponse(raw: string, command: string): ElmResponse {
  const normalizedCommand = command.replace(/\s+/g, '').toUpperCase();
  const lines = splitLines(raw).filter((line) => {
    // Echo is on by default; remove the echoed command so it is not mistaken for data.
    return line.replace(/\s+/g, '').toUpperCase() !== normalizedCommand;
  });

  if (lines.some((line) => line === 'STOPPED')) {
    return { kind: 'interrupted' };
  }
  if (lines.includes('NO DATA')) {
    return { kind: 'no-data' };
  }
  if (lines.includes('?')) {
    return { kind: 'unknown-command' };
  }

  const busError = lines.find((line) => BUS_ERROR_PATTERNS.some((p) => p.test(line)));
  if (busError) {
    return { kind: 'bus-error', message: busError };
  }

  const adapterError = lines.find((line) => /^(ERROR|\?ERROR)/.test(line));
  if (adapterError) {
    return { kind: 'adapter-error', message: adapterError };
  }

  // Data lines: remove spaces and upper-case, so "41 0C 1A F8" becomes "410C1AF8".
  return {
    kind: 'data',
    lines: lines.map((line) => line.replace(/\s+/g, '').toUpperCase()),
  };
}
