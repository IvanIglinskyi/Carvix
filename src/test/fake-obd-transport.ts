import type { ConnectionState } from '@/domain/connection';
import type { ObdTransport } from '@/platform/obd-transport';

/**
 * In-memory transport for tests. It records writes and lets a test push adapter output.
 * It never touches the radio; hardware checks belong to the device spike.
 */
export class FakeObdTransport implements ObdTransport {
  readonly kind = 'fake' as const;
  readonly writes: string[] = [];
  /** Optional hook: return false to simulate a failed write. */
  writeHandler: (text: string) => boolean = () => true;
  private dataListeners = new Set<(chunk: string) => void>();
  private stateListeners = new Set<(state: ConnectionState) => void>();

  async connect(): Promise<void> {
    this.emitState({ kind: 'connected', deviceLabel: 'Fake adapter' });
  }

  async disconnect(): Promise<void> {
    this.emitState({ kind: 'disconnected' });
  }

  async write(text: string): Promise<void> {
    this.writes.push(text);
    if (!this.writeHandler(text)) {
      throw new Error('write failed');
    }
  }

  onData(listener: (chunk: string) => void): () => void {
    this.dataListeners.add(listener);
    return () => this.dataListeners.delete(listener);
  }

  onStateChange(listener: (state: ConnectionState) => void): () => void {
    this.stateListeners.add(listener);
    return () => this.stateListeners.delete(listener);
  }

  /** Test helper: deliver adapter output to current listeners. */
  emit(chunk: string): void {
    for (const listener of [...this.dataListeners]) listener(chunk);
  }

  private emitState(state: ConnectionState): void {
    for (const listener of [...this.stateListeners]) listener(state);
  }
}
