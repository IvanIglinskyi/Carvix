import { createTelemetryStore } from './telemetry-store';
import type { Reading } from './telemetry';

const valid: Reading = {
  kind: 'valid',
  name: 'Engine speed',
  value: 1726,
  unit: 'rpm',
  timestamp: 1,
  source: 'obd',
};

describe('telemetry store', () => {
  it('keeps only the latest reading per PID', () => {
    const store = createTelemetryStore();
    store.update(0x0c, valid);
    store.update(0x0c, { ...valid, value: 1800, timestamp: 2 });

    expect(store.snapshot().size).toBe(1);
    expect(store.get(0x0c)).toMatchObject({ value: 1800, timestamp: 2 });
  });

  it('gives a new snapshot object on each change, so subscribers can detect it', () => {
    const store = createTelemetryStore();
    const before = store.snapshot();
    store.update(0x0c, valid);
    expect(store.snapshot()).not.toBe(before);
    expect(before.size).toBe(0);
  });

  it('notifies subscribers and stops after unsubscribe', () => {
    const store = createTelemetryStore();
    const listener = jest.fn();
    const unsubscribe = store.subscribe(listener);

    store.update(0x0c, valid);
    expect(listener).toHaveBeenCalledTimes(1);

    unsubscribe();
    store.update(0x0c, valid);
    expect(listener).toHaveBeenCalledTimes(1);
  });

  it('clear() empties the store and notifies once', () => {
    const store = createTelemetryStore();
    store.update(0x0c, valid);
    const listener = jest.fn();
    store.subscribe(listener);

    store.clear();
    store.clear();

    expect(store.snapshot().size).toBe(0);
    expect(listener).toHaveBeenCalledTimes(1);
  });
});
