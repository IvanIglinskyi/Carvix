import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/AppText';
import { ConnectionStatusCard } from '@/components/ConnectionStatusCard';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Screen } from '@/components/Screen';
import { Surface } from '@/components/Surface';
import { initialConnectionState } from '@/domain/connection';
import type { UnavailableReason } from '@/domain/telemetry';
import type { DtcScanState } from '@/obd/dtc-scan';
import { colors, radii, spacing } from '@/theme/tokens';

export interface DiagnosticsScreenProps {
  /** Result of the last scan. The app has no transport yet, so the default is "not scanned". */
  scan?: DtcScanState;
}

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

export function DiagnosticsScreen({ scan = { kind: 'not-scanned' } }: DiagnosticsScreenProps) {
  const { t } = useTranslation();

  return (
    <Screen scroll>
      <AppText variant="display" weight="bold">
        {t('diagnostics.title')}
      </AppText>
      <ConnectionStatusCard state={initialConnectionState} />

      {scan.kind === 'not-scanned' ? (
        <Surface>
          <EmptyState
            title={t('diagnostics.notConnectedTitle')}
            body={t('diagnostics.notConnectedBody')}
          />
        </Surface>
      ) : null}

      {scan.kind === 'error' ? (
        <Surface>
          <ErrorState
            title={t('diagnostics.scanFailed')}
            message={t(errorMessageKey(scan.reason))}
          />
        </Surface>
      ) : null}

      {scan.kind === 'ok' ? (
        <>
          <CodeSection
            title={t('diagnostics.stored')}
            codes={scan.stored}
            emptyText={t('diagnostics.noStoredCodes')}
          />
          <CodeSection
            title={t('diagnostics.pending')}
            codes={scan.pending}
            emptyText={t('diagnostics.noPendingCodes')}
          />
          <AppText variant="caption" tone="tertiary">
            {t('diagnostics.codesNote')}
          </AppText>
        </>
      ) : null}
    </Screen>
  );
}

type ErrorMessageKey =
  'diagnostics.frameError' | 'diagnostics.malformed' | `liveData.reasons.${ReasonKey}`;

function errorMessageKey(
  reason: UnavailableReason | 'multi-frame-error' | 'malformed',
): ErrorMessageKey {
  if (reason === 'multi-frame-error') return 'diagnostics.frameError';
  if (reason === 'malformed') return 'diagnostics.malformed';
  return `liveData.reasons.${REASON_KEY[reason]}`;
}

function CodeSection({
  title,
  codes,
  emptyText,
}: {
  title: string;
  codes: readonly string[];
  emptyText: string;
}) {
  return (
    <Surface>
      <AppText variant="bodyLarge" weight="semibold">
        {title}
      </AppText>
      {codes.length === 0 ? (
        <AppText tone="secondary">{emptyText}</AppText>
      ) : (
        <View style={styles.codes}>
          {codes.map((code) => (
            <View key={code} style={styles.code} accessibilityLabel={code}>
              <AppText weight="semibold" style={styles.codeText}>
                {code}
              </AppText>
            </View>
          ))}
        </View>
      )}
    </Surface>
  );
}

const styles = StyleSheet.create({
  codes: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs, marginTop: spacing.xs },
  code: {
    borderRadius: radii.sm,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: colors.borderStrong,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xxs,
  },
  codeText: { fontVariant: ['tabular-nums'] },
});
