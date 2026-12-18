import { FakeObdTransport } from '@/test/fake-obd-transport';
import { ObdCommandClient } from './command-client';

/** The client starts each command in a microtask after send(); let queued work run. */
async function flush(): Promise<void> {
  for (let i = 0; i < 10; i++) await Promise.resolve();
}

describe('ObdCommandClient', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('writes the command with a carriage return and resolves on the prompt', async () => {
    const transport = new FakeObdTransport();
    const client = new ObdCommandClient(transport, { timeoutMs: 1000 });

    const pending = client.send('010C');
    await flush();
    transport.emit('41 0C 1A F8\r\r>');
    const result = await pending;

    expect(transport.writes).toEqual(['010C\r']);
    expect(result).toEqual({
      ok: true,
      response: { kind: 'data', lines: ['410C1AF8'] },
    });
  });

  it('waits for the prompt when the reply arrives in several chunks', async () => {
    const transport = new FakeObdTransport();
    const client = new ObdCommandClient(transport, { timeoutMs: 1000 });

    const pending = client.send('010C');
    await flush();
    transport.emit('41 0C 1A');
    transport.emit(' F8\r\r');
    transport.emit('>');

    await expect(pending).resolves.toMatchObject({ ok: true, response: { kind: 'data' } });
  });

  it('serializes commands: the second is written only after the first completes', async () => {
    const transport = new FakeObdTransport();
    const client = new ObdCommandClient(transport, { timeoutMs: 1000 });

    const first = client.send('010C');
    const second = client.send('010D');
    await flush();
    expect(transport.writes).toEqual(['010C\r']);

    transport.emit('41 0C 1A F8\r>');
    await first;
    await flush();
    expect(transport.writes).toEqual(['010C\r', '010D\r']);

    transport.emit('41 0D 3C\r>');
    await expect(second).resolves.toMatchObject({ ok: true, response: { lines: ['410D3C'] } });
  });

  it('returns a timeout result instead of throwing, then continues with the next command', async () => {
    const transport = new FakeObdTransport();
    const client = new ObdCommandClient(transport, { timeoutMs: 500 });

    const first = client.send('010C');
    const second = client.send('010D');
    await flush();

    await jest.advanceTimersByTimeAsync(500);
    await expect(first).resolves.toEqual({ ok: false, reason: 'timeout' });

    await flush();
    transport.emit('41 0D 3C\r>');
    await expect(second).resolves.toMatchObject({ ok: true });
  });

  it('reports a transport failure without hanging', async () => {
    const transport = new FakeObdTransport();
    transport.writeHandler = () => false;
    const client = new ObdCommandClient(transport, { timeoutMs: 1000 });

    await expect(client.send('010C')).resolves.toEqual({
      ok: false,
      reason: 'transport-error',
    });
  });

  it('keeps working after a failed write', async () => {
    const transport = new FakeObdTransport();
    const client = new ObdCommandClient(transport, { timeoutMs: 1000 });

    transport.writeHandler = () => false;
    await expect(client.send('010C')).resolves.toMatchObject({ ok: false });

    transport.writeHandler = () => true;
    const next = client.send('010D');
    await flush();
    transport.emit('41 0D 3C\r>');
    await expect(next).resolves.toMatchObject({ ok: true });
  });

  it('does not leak late output into the next command', async () => {
    const transport = new FakeObdTransport();
    const client = new ObdCommandClient(transport, { timeoutMs: 1000 });

    const pending = client.send('010C');
    await flush();
    transport.emit('41 0C 1A F8\r>');
    await pending;

    // Output that arrives with no command in flight must be ignored.
    transport.emit('GARBAGE>');
    const next = client.send('010D');
    await flush();
    transport.emit('41 0D 3C\r>');

    await expect(next).resolves.toMatchObject({ ok: true, response: { lines: ['410D3C'] } });
  });
});
