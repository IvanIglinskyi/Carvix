/**
 * Diagnostic trouble code decoding (SAE J2012). Mode 03 (stored) and mode 07 (pending).
 * Mode 04 (clear codes) is deliberately not implemented here; it needs an explicit user confirmation flow.
 */

export type DtcDecode =
  | { readonly ok: true; readonly codes: readonly string[] }
  | { readonly ok: false; readonly reason: 'wrong-response' | 'malformed' };

const LETTERS = ['P', 'C', 'B', 'U'] as const;

/** Decodes one 2-byte DTC. Returns null for 0000, which is padding, not a fault. */
export function decodeDtc(a: number, b: number): string | null {
  if (a === 0 && b === 0) return null;
  const letter = LETTERS[(a >> 6) & 0x03] ?? 'P';
  const digit1 = (a >> 4) & 0x03;
  const digit2 = a & 0x0f;
  const digit3 = (b >> 4) & 0x0f;
  const digit4 = b & 0x0f;
  return `${letter}${digit1}${digit2.toString(16)}${digit3.toString(16)}${digit4.toString(16)}`.toUpperCase();
}

/**
 * @param payload reassembled ISO-TP payload: [0x43 | 0x47, pair, pair, ...]
 */
export function decodeDtcResponse(payload: readonly number[], mode: '03' | '07'): DtcDecode {
  const expectedHeader = mode === '03' ? 0x43 : 0x47;
  if (payload[0] !== expectedHeader) return { ok: false, reason: 'wrong-response' };
  const body = payload.slice(1);
  if (body.length % 2 !== 0) return { ok: false, reason: 'malformed' };

  const codes: string[] = [];
  for (let i = 0; i < body.length; i += 2) {
    const code = decodeDtc(body[i] ?? 0, body[i + 1] ?? 0);
    if (code) codes.push(code);
  }
  return { ok: true, codes };
}
