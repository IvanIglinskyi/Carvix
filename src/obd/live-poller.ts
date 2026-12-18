import type { Reading } from '@/domain/telemetry';
import type { TelemetryStore } from '@/domain/telemetry-store';
import type { ObdCommandClient } from './command-client';
import { readPid } from './readers';

export interface LivePollerOptions {
  /** PIDs to cycle through, in order. */
  readonly pids: readonly number[];
  /** Set of PIDs the ECU reported as supported. Others are reported unsupported without a request. */
  readonly supported?: ReadonlySet<number>;
  readonly headers?: boolean;
  /** Pause between full cycles over all PIDs. */
  readonly cycleIntervalMs: number;
  readonly now: () => number;
}

/**
 * Polls PIDs one by one and writes each result into the telemetry store.
 * Requests are serialized by the command client, so polling never runs two commands at once.
 * start() and stop() are idempotent. stop() cancels the pending wait; no request is sent afterwards.
 */
export class LivePoller {
  private running = false;
  private timer: ReturnType<typeof setTimeout> | undefined;
  private wake: (() => void) | undefined;

  constructor(
    private readonly client: ObdCommandClient,
    private readonly store: Pick<TelemetryStore, 'update'>,
    private readonly options: LivePollerOptions,
  ) {}

  get isRunning(): boolean {
    return this.running;
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    void this.loop();
  }

  stop(): void {
    if (!this.running) return;
    this.running = false;
    if (this.timer !== undefined) clearTimeout(this.timer);
    this.timer = undefined;
    this.wake?.();
    this.wake = undefined;
  }

  private async loop(): Promise<void> {
    while (this.running) {
      for (const pid of this.options.pids) {
        if (!this.running) return;
        const reading: Reading = await readPid(
          this.client,
          pid,
          { headers: this.options.headers, now: this.options.now },
          this.options.supported,
        );
        if (!this.running) return;
        this.store.update(pid, reading);
      }
      await this.pause(this.options.cycleIntervalMs);
    }
  }

  private pause(ms: number): Promise<void> {
    return new Promise((resolve) => {
      this.wake = resolve;
      this.timer = setTimeout(() => {
        this.timer = undefined;
        this.wake = undefined;
        resolve();
      }, ms);
    });
  }
}
