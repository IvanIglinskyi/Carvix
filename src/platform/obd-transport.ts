import type { ConnectionState } from '@/domain/connection';

/**
 * Byte-level link to an OBD adapter. Implementations: BLE (CoreBluetooth / Android BLE),
 * Wi-Fi, and Android Classic (Kotlin module). No implementation here touches the radio.
 *
 * Contract:
 * - connect() resolves only when the link is usable. It rejects on failure or when the signal aborts.
 * - write() sends raw text; framing (carriage return) is the caller's job.
 * - onData() delivers chunks in arrival order. Chunks may split or merge responses.
 * - Subscriptions return an unsubscribe function. Callers must unsubscribe on teardown.
 */
export interface ObdTransport {
  readonly kind: 'ble' | 'wifi' | 'classic' | 'fake';
  connect(signal?: AbortSignal): Promise<void>;
  disconnect(): Promise<void>;
  write(text: string): Promise<void>;
  onData(listener: (chunk: string) => void): () => void;
  onStateChange(listener: (state: ConnectionState) => void): () => void;
}
