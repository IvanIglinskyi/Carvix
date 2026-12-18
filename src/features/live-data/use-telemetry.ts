import { useEffect, useState, useSyncExternalStore } from 'react';

import type { TelemetryStore } from '@/domain/telemetry-store';

/** How often the screen re-evaluates freshness, so a value turns "stale" without new data. */
export const FRESHNESS_TICK_MS = 1000;

/** Readings older than this are shown as stale. */
export const MAX_READING_AGE_MS = 3000;

/** Latest readings plus a clock that advances, so freshness labels stay correct between updates. */
export function useTelemetry(store: TelemetryStore) {
  const readings = useSyncExternalStore(store.subscribe, store.snapshot, store.snapshot);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), FRESHNESS_TICK_MS);
    return () => clearInterval(id);
  }, []);

  return { readings, now };
}
