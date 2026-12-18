import { act, render, screen } from '@testing-library/react-native';

import { createTelemetryStore } from '@/domain/telemetry-store';
import type { Reading } from '@/domain/telemetry';
import { LiveDataScreen } from './LiveDataScreen';

const valid = (timestamp: number, value = 1726): Reading => ({
  kind: 'valid',
  name: 'Engine speed',
  value,
  unit: 'rpm',
  timestamp,
  source: 'obd',
});

describe('LiveDataScreen', () => {
  it('shows "no data source" and no values when nothing has been read', async () => {
    await render(<LiveDataScreen store={createTelemetryStore()} />);

    expect(screen.getByText('No data source')).toBeOnTheScreen();
    expect(screen.queryByText(/rpm/)).toBeNull();
  });

  it('shows a fresh reading with its unit and a Live label', async () => {
    const store = createTelemetryStore();
    store.update(0x0c, valid(Date.now()));

    await render(<LiveDataScreen store={store} />);

    expect(screen.getByText('Engine speed')).toBeOnTheScreen();
    expect(screen.getByText('1726 rpm')).toBeOnTheScreen();
    expect(screen.getByText('Live')).toBeOnTheScreen();
  });

  it('marks an old reading as stale instead of presenting it as live', async () => {
    const store = createTelemetryStore();
    store.update(0x0c, valid(Date.now() - 60_000));

    await render(<LiveDataScreen store={store} />);

    expect(screen.getByText('Stale')).toBeOnTheScreen();
    expect(screen.queryByText('Live')).toBeNull();
  });

  it('shows unsupported PIDs as unsupported, not as zero', async () => {
    const store = createTelemetryStore();
    store.update(0x2f, {
      kind: 'unsupported',
      name: 'Fuel level',
      reason: 'not-reported-by-ecu',
    });

    await render(<LiveDataScreen store={store} />);

    expect(screen.getByText('Not supported by this vehicle')).toBeOnTheScreen();
    expect(screen.queryByText('0 %')).toBeNull();
  });

  it('explains why a reading is unavailable', async () => {
    const store = createTelemetryStore();
    store.update(0x0c, { kind: 'unavailable', name: 'Engine speed', reason: 'timeout' });

    await render(<LiveDataScreen store={store} />);

    expect(screen.getByText('Adapter did not respond')).toBeOnTheScreen();
  });

  it('reflects store updates after mount', async () => {
    const store = createTelemetryStore();
    await render(<LiveDataScreen store={store} />);
    expect(screen.getByText('No data source')).toBeOnTheScreen();

    await act(async () => {
      store.update(0x0d, {
        kind: 'valid',
        name: 'Vehicle speed',
        value: 60,
        unit: 'km/h',
        timestamp: Date.now(),
        source: 'obd',
      });
    });

    expect(screen.getByText('60 km/h')).toBeOnTheScreen();
  });
});
