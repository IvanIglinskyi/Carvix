import { FakeObdTransport } from '@/test/fake-obd-transport';
import { ObdCommandClient } from './command-client';
import { detectSupportedPids, readDtcs, readPid } from './readers';

const NOW = 1_234;

/**
 * Wires a fake adapter: each written command is answered from `replies`.
 * Unknown commands get "?" so a test never waits for a timeout by accident.
 */
function setupAdapter(replies: Record<string, string>) {
  const transport = new FakeObdTransport();
  transport.writeHandler = (text) => {
    const command = text.replace('\r', '');
    transport.emit(replies[command] ?? '?\r>');
    return true;
  };
  const client = new ObdCommandClient(transport, { timeoutMs: 1000 });
  return { transport, client };
}

const options = { now: () => NOW };

describe('readPid', () => {
  it('returns a valid reading with unit, timestamp and source', async () => {
    const { client } = setupAdapter({ '010C': '410C1AF8\r\r>' });

    await expect(readPid(client, 0x0c, options)).resolves.toEqual({
      kind: 'valid',
      name: 'Engine speed',
      value: 1726,
      unit: 'rpm',
      timestamp: NOW,
      source: 'obd',
    });
  });

  it('reports an ECU that does not support the PID without sending a request', async () => {
    const { client, transport } = setupAdapter({});

    const reading = await readPid(client, 0x0c, options, new Set([0x0d]));

    expect(reading).toEqual({
      kind: 'unsupported',
      name: 'Engine speed',
      reason: 'not-reported-by-ecu',
    });
    expect(transport.writes).toEqual([]);
  });

  it('reports NO DATA as unavailable, never as zero', async () => {
    const { client } = setupAdapter({ '010C': 'NO DATA\r\r>' });

    await expect(readPid(client, 0x0c, options)).resolves.toEqual({
      kind: 'unavailable',
      name: 'Engine speed',
      reason: 'no-data',
    });
  });

  it('reports bus errors with their reason', async () => {
    const { client } = setupAdapter({ '010C': 'SEARCHING...\rUNABLE TO CONNECT\r>' });

    await expect(readPid(client, 0x0c, options)).resolves.toMatchObject({
      kind: 'unavailable',
      reason: 'bus-error',
    });
  });

  it('reports a response for a different PID as malformed', async () => {
    const { client } = setupAdapter({ '010C': '410D3C\r\r>' });

    await expect(readPid(client, 0x0c, options)).resolves.toMatchObject({
      kind: 'unavailable',
      reason: 'malformed',
    });
  });

  it('reports a PID outside the catalog as not requested', async () => {
    const { client, transport } = setupAdapter({});

    await expect(readPid(client, 0xff, options)).resolves.toMatchObject({
      kind: 'unavailable',
      reason: 'not-requested',
    });
    expect(transport.writes).toEqual([]);
  });

  it('reports a timeout as unavailable', async () => {
    jest.useFakeTimers();
    try {
      const transport = new FakeObdTransport();
      transport.writeHandler = () => true; // adapter stays silent
      const client = new ObdCommandClient(transport, { timeoutMs: 500 });

      const pending = readPid(client, 0x0c, options);
      await jest.advanceTimersByTimeAsync(500);

      await expect(pending).resolves.toMatchObject({ kind: 'unavailable', reason: 'timeout' });
    } finally {
      jest.useRealTimers();
    }
  });
});

describe('detectSupportedPids', () => {
  it('follows the bitmaps while the ECU reports further blocks', async () => {
    const { client } = setupAdapter({
      '0100': '41 00 BE 3F A8 13\r\r>',
      '0120': '41 20 80 00 00 01\r\r>',
      '0140': '41 40 00 00 00 00\r\r>',
    });

    const result = await detectSupportedPids(client, options);

    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect([...result.pids].sort((a, b) => a - b)).toEqual(
      expect.arrayContaining([0x01, 0x03, 0x04, 0x05, 0x06, 0x07, 0x21]),
    );
    // Bit-level check: 0x02 is clear in the 0x00 bitmap, 0x0C (engine speed) is set.
    expect(result.pids.has(0x02)).toBe(false);
    expect(result.pids.has(0x0c)).toBe(true);
  });

  it('fails clearly when the first bitmap is not answered', async () => {
    const { client } = setupAdapter({ '0100': 'NO DATA\r\r>' });

    await expect(detectSupportedPids(client, options)).resolves.toEqual({
      ok: false,
      reason: 'no-data',
    });
  });
});

describe('readDtcs', () => {
  it('decodes a single-frame mode 03 response', async () => {
    // Headers off: PCI 03, then 43 01 33 (P0133).
    const { client } = setupAdapter({ '03': '03 43 01 33\r\r>' });

    await expect(readDtcs(client, '03', options)).resolves.toEqual({
      ok: true,
      codes: ['P0133'],
    });
  });

  it('decodes a multi-frame mode 03 response', async () => {
    const reply = '0:1009430133421081\r1:2101C000AAAAAAAA\r\r>';
    const { client } = setupAdapter({ '03': reply });

    await expect(readDtcs(client, '03', options)).resolves.toEqual({
      ok: true,
      codes: ['P0133', 'C0210', 'B0101', 'U0000'],
    });
  });

  it('treats NO DATA as no stored codes, not as a failure', async () => {
    const { client } = setupAdapter({ '03': 'NO DATA\r\r>' });

    await expect(readDtcs(client, '03', options)).resolves.toEqual({ ok: true, codes: [] });
  });

  it('reports a broken multi-frame sequence instead of returning partial codes', async () => {
    // Consecutive frame with sequence 2 where 1 is expected.
    const reply = '0:1009430133421081\r1:2201C000AAAAAAAA\r\r>';
    const { client } = setupAdapter({ '03': reply });

    await expect(readDtcs(client, '03', options)).resolves.toEqual({
      ok: false,
      reason: 'multi-frame-error',
    });
  });
});
