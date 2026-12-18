import { decodeDtc, decodeDtcResponse } from './dtc';

describe('decodeDtc', () => {
  it.each([
    [0x01, 0x33, 'P0133'], // oxygen sensor circuit: P prefix, generic digits
    [0x03, 0x01, 'P0301'], // cylinder 1 misfire
    [0x42, 0x10, 'C0210'], // chassis prefix C
    [0x81, 0x01, 'B0101'], // body prefix B
    [0xc0, 0x00, 'U0000'], // network prefix U
    [0x3f, 0xff, 'P3FFF'], // hex digits are upper-cased
  ])('decodes bytes %i %i as %s', (a, b, code) => {
    expect(decodeDtc(a, b)).toBe(code);
  });

  it('treats 0000 as padding, not a fault', () => {
    expect(decodeDtc(0x00, 0x00)).toBeNull();
  });
});

describe('decodeDtcResponse', () => {
  it('decodes all pairs and skips padding', () => {
    expect(decodeDtcResponse([0x43, 0x01, 0x33, 0x00, 0x00], '03')).toEqual({
      ok: true,
      codes: ['P0133'],
    });
  });

  it('accepts mode 07 with its own header byte', () => {
    expect(decodeDtcResponse([0x47, 0x03, 0x01], '07')).toEqual({ ok: true, codes: ['P0301'] });
  });

  it('rejects a response with the wrong header for the requested mode', () => {
    expect(decodeDtcResponse([0x47, 0x03, 0x01], '03')).toEqual({
      ok: false,
      reason: 'wrong-response',
    });
  });

  it('rejects an odd number of code bytes', () => {
    expect(decodeDtcResponse([0x43, 0x01, 0x33, 0x42], '03')).toEqual({
      ok: false,
      reason: 'malformed',
    });
  });

  it('returns an empty list when the ECU reports no codes', () => {
    expect(decodeDtcResponse([0x43], '03')).toEqual({ ok: true, codes: [] });
  });
});
