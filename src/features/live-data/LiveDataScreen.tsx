import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { ConnectionStatusCard } from '@/components/ConnectionStatusCard';
import { EmptyState } from '@/components/EmptyState';
import { Screen } from '@/components/Screen';
import { StatusPill } from '@/components/StatusPill';
import { Surface } from '@/components/Surface';
import { initialConnectionState } from '@/domain/connection';
import { freshness, type Reading, type UnavailableReason } from '@/domain/telemetry';
import type { TelemetryStore } from '@/domain/telemetry-store';
import { PID_CATALOG } from '@/obd/pids';
import { colors, spacing } from '@/theme/tokens';
import { telemetryStore as defaultStore } from './telemetry-session';
import { MAX_READING_AGE_MS, useTelemetry } from './use-telemetry';

/** Translation keys per PID. Names never come from the catalog into the UI. */
type PidNameKey =
  | 'engineLoad'
  | 'coolantTemp'
  | 'engineSpeed'
  | 'vehicleSpeed'
  | 'intakeTemp'
  | 'massAirFlow'
  | 'throttle'
  | 'fuelLevel'
  | 'voltage';

const PID_NAME_KEY: Record<number, PidNameKey> = {
  0x04: 'engineLoad',
  0x05: 'coolantTemp',
  0x0c: 'engineSpeed',
  0x0d: 'vehicleSpeed',
  0x0f: 'intakeTemp',
  0x10: 'massAirFlow',
  0x11: 'throttle',
  0x2f: 'fuelLevel',
  0x42: 'voltage',
};

type ReasonKey =
  | 'noData'
  | 'timeout'
  | 'busError'
  | 'adapterError'
  | 'interrupted'
  | 'transportError'
  | 'malformed'
  | 'notRequested';

const REASON_KEY: Record<UnavailableReason, ReasonKey> = {
  'no-data': 'noData',
  timeout: 'timeout',
  'bus-error': 'busError',
  'adapter-error': 'adapterError',
  interrupted: 'interrupted',
  'transport-error': 'transportError',
  malformed: 'malformed',
  'not-requested': 'notRequested',
};

export interface LiveDataScreenProps {
  /** Injected in tests; the app uses the shared telemetry store. */
  store?: TelemetryStore;
}

export function LiveDataScreen({ store = defaultStore }: LiveDataScreenProps) {
  const { t } = useTranslation();
  const { readings, now } = useTelemetry(store);

  // Show PIDs in catalog order, only those with a status to show.
  const rows = PID_CATALOG.flatMap((definition) => {
    const reading = readings.get(definition.pid);
    return reading ? [{ pid: definition.pid, reading }] : [];
  });

  return (
    <Screen scroll>
      <AppText variant="display" weight="bold">
        {t('liveData.title')}
      </AppText>
      <ConnectionStatusCard state={initialConnectionState} />

      {rows.length === 0 ? (
        <Surface>
          <EmptyState title={t('liveData.noSourceTitle')} body={t('liveData.noSourceBody')} />
        </Surface>
      ) : (
        <Surface style={styles.list}>
          {rows.map(({ pid, reading }) => (
            <ReadingRow
              key={pid}
              label={t(`liveData.pids.${PID_NAME_KEY[pid] ?? 'engineLoad'}`)}
              reading={reading}
              now={now}
              describe={{
                fresh: t('liveData.fresh'),
                stale: t('liveData.stale'),
                unsupported: t('liveData.unsupported'),
                reason: (reason) => t(`liveData.reasons.${REASON_KEY[reason]}`),
              }}
            />
          ))}
        </Surface>
      )}
    </Screen>
  );
}

interface ReadingRowProps {
  label: string;
  reading: Reading;
  now: number;
  describe: {
    fresh: string;
    stale: string;
    unsupported: string;
    reason: (reason: UnavailableReason) => string;
  };
}

function formatValue(value: number): string {
  return String(Math.round(value * 10) / 10);
}

function ReadingRow({ label, reading, now, describe }: ReadingRowProps) {
  if (reading.kind === 'unsupported') {
    return (
      <View style={styles.row} accessibilityLabel={`${label}: ${describe.unsupported}`}>
        <AppText weight="medium">{label}</AppText>
        <AppText variant="caption" tone="tertiary">
          {describe.unsupported}
        </AppText>
      </View>
    );
  }

  if (reading.kind === 'unavailable') {
    const text = describe.reason(reading.reason);
    return (
      <View style={styles.row} accessibilityLabel={`${label}: ${text}`}>
        <AppText weight="medium">{label}</AppText>
        <AppText variant="caption" tone="tertiary">
          {text}
        </AppText>
      </View>
    );
  }

  const isStale = freshness(reading, now, MAX_READING_AGE_MS) === 'stale';
  const valueText = `${formatValue(reading.value)} ${reading.unit}`;
  return (
    <View style={styles.row} accessibilityLabel={`${label}: ${valueText}`}>
      <View style={styles.labelColumn}>
        <AppText weight="medium">{label}</AppText>
        <StatusPill
          label={isStale ? describe.stale : describe.fresh}
          tone={isStale ? 'stale' : 'ok'}
        />
      </View>
      <AppText
        variant="bodyLarge"
        weight="semibold"
        style={{ color: isStale ? colors.statusStale : colors.textPrimary }}
      >
        {valueText}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  list: { padding: 0, gap: 0 },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.sm,
    minHeight: 60,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  labelColumn: { flex: 1, gap: spacing.xxs },
});
