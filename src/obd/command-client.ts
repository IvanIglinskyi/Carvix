import type { ObdTransport } from '@/platform/obd-transport';
import { type ElmResponse, parseElmResponse } from './elm-response';

export type CommandResult =
  | { readonly ok: true; readonly response: ElmResponse }
  | { readonly ok: false; readonly reason: 'timeout' | 'transport-error' };

export interface ObdCommandClientOptions {
  readonly timeoutMs: number;
}

/**
 * Sends one command at a time over a transport and waits for the ELM prompt ('>').
 * Commands are serialized: the next one is written only after the previous one settled.
 * Each command has a timeout. A timeout is a result, not an exception, so callers decide recovery.
 */
export class ObdCommandClient {
  private queue: Promise<unknown> = Promise.resolve();

  constructor(
    private readonly transport: ObdTransport,
    private readonly options: ObdCommandClientOptions,
  ) {}

  send(command: string): Promise<CommandResult> {
    const run = () => this.execute(command);
    const next = this.queue.then(run, run);
    // Keep the chain alive even if one command throws unexpectedly.
    this.queue = next.catch(() => undefined);
    return next;
  }

  private execute(command: string): Promise<CommandResult> {
    return new Promise<CommandResult>((resolve) => {
      let buffer = '';
      let settled = false;

      const finish = (result: CommandResult) => {
        if (settled) return;
        settled = true;
        clearTimeout(timer);
        unsubscribe();
        resolve(result);
      };

      const unsubscribe = this.transport.onData((chunk) => {
        buffer += chunk;
        if (buffer.includes('>')) {
          finish({ ok: true, response: parseElmResponse(buffer, command) });
        }
      });

      const timer = setTimeout(
        () => finish({ ok: false, reason: 'timeout' }),
        this.options.timeoutMs,
      );

      this.transport.write(`${command}\r`).catch(() => {
        finish({ ok: false, reason: 'transport-error' });
      });
    });
  }
}
