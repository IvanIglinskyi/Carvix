import { decodeMode01, findPid, hexToBytes, parseSupportedPids } from './pids';

const decode = (pid: number, payloadHex: string) => {
  const definition = findPid(pid);
  if (!definition) throw new Error(`no definition for ${pid}`);
  return decodeMode01(hexToBytes(payloadHex) ?? [], definition);
};

describe('mode 01 decoders (SAE J1979 formulas)', () => {
  it.each([
    ['engine speed', 0x0c, '410C1AF8', 1726, 'rpm'],
    ['vehicle speed', 0x0d, '410D3C', 60, 'km/h'],
    ['coolant temperature', 0x05, '41057B', 83, '°C'],
    ['intake air temperature', 0x0f, '410F28', 0, '°C'],
    ['mass air flow', 0x10, '411001F4', 5, 'g/s'],
    ['throttle position full', 0x11, '4111FF', 100, '%'],
    ['throttle position closed', 0x11, '411100', 0, '%'],
    ['control module voltage', 0x42, '41423A98', 15, 'V'],
    ['engine load full', 0x04, '4104FF', 100, '%'],
  ])('decodes %s', (_name, pid, hex, expected) => {
    const result = decode(pid, hex);
    expect(result).toEqual({ ok: true, value: expect.any(Number) });
    if (result.ok) expect(result.value).toBeCloseTo(expected, 5);
  });

  it('decodes fuel tank level as a percentage', () => {
    const result = decode(0x2f, '412F80');
    expect(result.ok && result.value).toBeCloseTo(50.196, 2);
  });

  it('rejects a response for a different PID instead of decoding it', () => {
    expect(decode(0x0c, '410D3C')).toEqual({ ok: false, reason: 'pid-mismatch' });
  });

  it('rejects a response that is not mode 01', () => {
    expect(decode(0x0c, '430133')).toEqual({ ok: false, reason: 'not-mode01' });
  });

  it('rejects a truncated response instead of padding it with zeros', () => {
    expect(decode(0x0c, '410C1A')).toEqual({ ok: false, reason: 'too-short' });
  });

  it('returns null for PIDs outside the catalog', () => {
    expect(findPid(0xff)).toBeUndefined();
  });
});

describe('supported PID bitmaps', () => {
  it('reads the PIDs from the 0x00 bitmap and follows the next-block flag', () => {
    // Classic example bitmap: 01, 03, 04, 05, 06, 07 are set; the last bit says block 0x20 exists.
    const block = parseSupportedPids(hexToBytes('41 00 BE 3F A8 13'.replace(/ /g, '')) ?? [], 0x00);

    expect(block?.pids).toEqual(expect.arrayContaining([1, 3, 4, 5, 6, 7]));
    expect(block?.pids).not.toContain(2);
    expect(block?.nextBlockSupported).toBe(true);
  });

  it('returns null for a bitmap answering a different block', () => {
    expect(parseSupportedPids([0x41, 0x20, 0, 0, 0, 0], 0x00)).toBeNull();
  });

  it('reports no next block when the final bit is clear', () => {
    const block = parseSupportedPids([0x41, 0x40, 0, 0, 0, 0], 0x40);
    expect(block).toEqual({ pids: [], nextBlockSupported: false });
  });
});
