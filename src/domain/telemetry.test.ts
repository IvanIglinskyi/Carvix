import { freshness, type Reading } from './telemetry';

const reading = (timestamp: number): Extract<Reading, { kind: 'valid' }> => ({
  kind: 'valid',
  name: 'Vehicle speed',
  value: 60,
  unit: 'km/h',
  timestamp,
  source: 'obd',
});

describe('freshness', () => {
  it('is fresh within the allowed age', () => {
    expect(freshness(reading(1_000), 1_500, 1_000)).toBe('fresh');
  });

  it('is stale once older than the allowed age', () => {
    expect(freshness(reading(1_000), 2_001, 1_000)).toBe('stale');
  });

  it('is fresh at exactly the allowed age', () => {
    expect(freshness(reading(1_000), 2_000, 1_000)).toBe('fresh');
  });
});
