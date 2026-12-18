import type { Reading } from './telemetry';

/**
 * Latest reading per PID. Bounded by the number of PIDs, not by time, so it cannot grow
 * with session length. Immutable snapshots: a new Map is created on every change, which
 * lets React's useSyncExternalStore detect updates.
 */
export interface TelemetryStore {
  update(pid: number, reading: Reading): void;
  get(pid: number): Reading | undefined;
  snapshot(): ReadonlyMap<number, Reading>;
  subscribe(listener: () => void): () => void;
  clear(): void;
}

export function createTelemetryStore(): TelemetryStore {
  let entries: ReadonlyMap<number, Reading> = new Map();
  const listeners = new Set<() => void>();

  const emit = () => {
    for (const listener of [...listeners]) listener();
  };

  return {
    update(pid, reading) {
      entries = new Map(entries).set(pid, reading);
      emit();
    },
    get: (pid) => entries.get(pid),
    snapshot: () => entries,
    subscribe(listener) {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    clear() {
      if (entries.size === 0) return;
      entries = new Map();
      emit();
    },
  };
}
