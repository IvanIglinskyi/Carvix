import { FakeObdTransport } from '@/test/fake-obd-transport';
import { ObdCommandClient } from './command-client';
import { initializeAdapter, initSequence } from './adapter-init';

/** Adapter that answers init commands; `overrides` replaces single answers. */
function setupAdapter(overrides: Record<string, string> = {}) {
  const transport = new FakeObdTransport();
  const replies: Record<string, string> = {
    ATZ: 'ATZ\rELM327 v1.5\r\r>',
    ATE0: 'ATE0\rOK\r\r>',
    ATL0: 'ATL0\rOK\r\r>',
    ATS0: 'ATS0\rOK\r\r>',
    ATH0: 'ATH0\rOK\r\r>',
    ATH1: 'ATH1\rOK\r\r>',
    ATSP0: 'ATSP0\rOK\r\r>',
    ...overrides,
  };
  transport.writeHandler = (text) => {
    transport.emit(replies[text.replace('\r', '')] ?? '?\r>');
    return true;
  };
  const client = new ObdCommandClient(transport, { timeoutMs: 1000 });
  return { transport, client };
}

describe('initSequence', () => {
  it('resets, disables echo and line feeds, and selects automatic protocol', () => {
    expect(initSequence({ headers: false }).map((s) => s.command)).toEqual([
      'ATZ',
      'ATE0',
      'ATL0',
      'ATS0',
      'ATH0',
      'ATSP0',
    ]);
  });

  it('turns headers on when requested', () => {
    expect(initSequence({ headers: true }).map((s) => s.command)).toContain('ATH1');
  });
});

describe('initializeAdapter', () => {
  it('sends every step in order and returns the adapter banner', async () => {
    const { client, transport } = setupAdapter();

    const result = await initializeAdapter(client, { headers: false });

    expect(result).toEqual({ ok: true, identity: 'ELM327V1.5' });
    expect(transport.writes).toEqual(['ATZ\r', 'ATE0\r', 'ATL0\r', 'ATS0\r', 'ATH0\r', 'ATSP0\r']);
  });

  it('stops at the first step the adapter rejects and names it', async () => {
    const { client, transport } = setupAdapter({ ATE0: '?\r>' });

    const result = await initializeAdapter(client, { headers: false });

    expect(result).toEqual({ ok: false, command: 'ATE0', reason: 'adapter-error' });
    expect(transport.writes).toEqual(['ATZ\r', 'ATE0\r']);
  });

  it('rejects a reset that does not show the ELM327 banner', async () => {
    const { client } = setupAdapter({ ATZ: 'ATZ\rOK\r\r>' });

    await expect(initializeAdapter(client, { headers: false })).resolves.toEqual({
      ok: false,
      command: 'ATZ',
      reason: 'unexpected-reply',
    });
  });

  it('reports a step that gets no answer', async () => {
    jest.useFakeTimers();
    try {
      const transport = new FakeObdTransport();
      const replies: Record<string, string> = {
        ATZ: 'ELM327 v1.5\r>',
        ATE0: 'OK\r>',
      };
      transport.writeHandler = (text) => {
        const command = text.replace('\r', '');
        // ATL0 is the adapter that goes silent.
        if (command !== 'ATL0') transport.emit(replies[command] ?? 'OK\r>');
        return true;
      };
      const client = new ObdCommandClient(transport, { timeoutMs: 1000 });

      const pending = initializeAdapter(client, { headers: false });
      await jest.advanceTimersByTimeAsync(1000);

      await expect(pending).resolves.toEqual({
        ok: false,
        command: 'ATL0',
        reason: 'no-response',
      });
    } finally {
      jest.useRealTimers();
    }
  });

  it('turns headers on with ATH1 when asked', async () => {
    const { client, transport } = setupAdapter();

    await initializeAdapter(client, { headers: true });

    expect(transport.writes).toContain('ATH1\r');
    expect(transport.writes).not.toContain('ATH0\r');
  });
});
