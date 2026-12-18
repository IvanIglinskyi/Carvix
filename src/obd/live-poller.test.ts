import { createTelemetryStore } from '@/domain/telemetry-store';
import { FakeObdTransport } from '@/test/fake-obd-transport';
import { ObdCommandClient } from './command-client';
import { LivePoller } from './live-poller';

/** Adapter that answers 010C and 010D and reports anything else as unknown. */
function setup() {
  const transport = new FakeObdTransport();
  const replies: Record<string, string> = {
    '010C': '410C1AF8\r\r>',
    '010D': '410D3C\r\r>',
  };
  transport.writeHandler = (text) => {
    transport.emit(replies[text.replace('\r', '')] ?? '?\r>');
    return true;
  };
  const client = new ObdCommandClient(transport, { timeoutMs: 1000 });
  return { transport, client };
}

async function settle(): Promise<void> {
  for (let i = 0; i < 50; i++) await Promise.resolve();
}

describe('LivePoller', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('writes each PID result into the store with its status', async () => {
    const { client } = setup();
    const store = createTelemetryStore();
    const poller = new LivePoller(client, store, {
      pids: [0x0c, 0x0d],
      cycleIntervalMs: 1000,
      now: () => 42,
    });

    poller.start();
    await settle();

    expect(store.get(0x0c)).toMatchObject({ kind: 'valid', value: 1726, timestamp: 42 });
    expect(store.get(0x0d)).toMatchObject({ kind: 'valid', value: 60 });
    poller.stop();
  });

  it('does not query PIDs the ECU does not support', async () => {
    const { client, transport } = setup();
    const store = createTelemetryStore();
    const poller = new LivePoller(client, store, {
      pids: [0x0c, 0x0d],
      supported: new Set([0x0c]),
      cycleIntervalMs: 1000,
      now: () => 0,
    });

    poller.start();
    await settle();
    poller.stop();

    expect(transport.writes).toEqual(['010C\r']);
    expect(store.get(0x0d)).toMatchObject({ kind: 'unsupported' });
  });

  it('repeats the cycle after the interval and stops sending when stopped', async () => {
    const { client, transport } = setup();
    const store = createTelemetryStore();
    const poller = new LivePoller(client, store, {
      pids: [0x0c],
      cycleIntervalMs: 1000,
      now: () => 0,
    });

    poller.start();
    await settle();
    expect(transport.writes).toHaveLength(1);

    await jest.advanceTimersByTimeAsync(1000);
    await settle();
    expect(transport.writes).toHaveLength(2);

    poller.stop();
    await jest.advanceTimersByTimeAsync(5000);
    await settle();
    expect(transport.writes).toHaveLength(2);
    expect(poller.isRunning).toBe(false);
  });

  it('is idempotent: starting twice does not double the polling', async () => {
    const { client, transport } = setup();
    const poller = new LivePoller(client, createTelemetryStore(), {
      pids: [0x0c],
      cycleIntervalMs: 1000,
      now: () => 0,
    });

    poller.start();
    poller.start();
    await settle();
    poller.stop();

    expect(transport.writes).toEqual(['010C\r']);
  });
});
