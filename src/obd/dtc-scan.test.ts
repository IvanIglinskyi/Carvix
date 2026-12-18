import { FakeObdTransport } from '@/test/fake-obd-transport';
import { ObdCommandClient } from './command-client';
import { scanDtcs } from './dtc-scan';

function setup(replies: Record<string, string>) {
  const transport = new FakeObdTransport();
  transport.writeHandler = (text) => {
    transport.emit(replies[text.replace('\r', '')] ?? '?\r>');
    return true;
  };
  return new ObdCommandClient(transport, { timeoutMs: 1000 });
}

describe('scanDtcs', () => {
  it('returns stored and pending codes with the scan time', async () => {
    const client = setup({
      '03': '03 43 01 33\r\r>',
      '07': '03 47 03 01\r\r>',
    });

    await expect(scanDtcs(client, { now: () => 99 })).resolves.toEqual({
      kind: 'ok',
      stored: ['P0133'],
      pending: ['P0301'],
      scannedAt: 99,
    });
  });

  it('reports no codes as an empty successful scan', async () => {
    const client = setup({ '03': 'NO DATA\r\r>', '07': 'NO DATA\r\r>' });

    await expect(scanDtcs(client, { now: () => 0 })).resolves.toMatchObject({
      kind: 'ok',
      stored: [],
      pending: [],
    });
  });

  it('fails the whole scan when the pending read fails', async () => {
    const client = setup({ '03': '03 43 01 33\r\r>', '07': 'UNABLE TO CONNECT\r>' });

    await expect(scanDtcs(client, { now: () => 0 })).resolves.toEqual({
      kind: 'error',
      reason: 'bus-error',
    });
  });
});
