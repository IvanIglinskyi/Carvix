import { createTelemetryStore } from '@/domain/telemetry-store';

/**
 * App-wide latest readings. Nothing writes here until a transport is connected and a poller runs.
 * Until then the Live Data screen shows "no data source" rather than any values.
 */
export const telemetryStore = createTelemetryStore();
