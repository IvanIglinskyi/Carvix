import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { AppText } from './AppText';
import { StatusPill, type StatusTone } from './StatusPill';
import { Surface } from './Surface';
import type { ConnectionState } from '@/domain/connection';
import { spacing } from '@/theme/tokens';

export interface ConnectionStatusCardProps {
  state: ConnectionState;
}

/**
 * Exhaustive over ConnectionState: adding a state without handling it is a compile error.
 * Milestone 0 renders only "disconnected" in practice; other branches are wired for later milestones.
 */
export function ConnectionStatusCard({ state }: ConnectionStatusCardProps) {
  const { t } = useTranslation();

  const { label, tone, hint } = ((): { label: string; tone: StatusTone; hint: string } => {
    switch (state.kind) {
      case 'disconnected':
        return {
          label: t('connection.disconnectedTitle'),
          tone: 'unknown',
          hint: t('connection.disconnectedHint'),
        };
      case 'scanning':
        return {
          label: t('connection.scanningTitle'),
          tone: 'warning',
          hint: t('connection.scanningHint'),
        };
      case 'connecting':
        return {
          label: t('connection.connectingTitle'),
          tone: 'warning',
          hint: state.deviceLabel,
        };
      case 'connected':
        return {
          label: t('connection.connectedTitle'),
          tone: 'ok',
          hint: state.deviceLabel,
        };
      case 'unsupported':
        return { label: t('connection.unsupportedTitle'), tone: 'stale', hint: state.reason };
      case 'error':
        return { label: t('connection.errorTitle'), tone: 'error', hint: state.reason };
      default: {
        const exhaustive: never = state;
        return exhaustive;
      }
    }
  })();

  return (
    <Surface accessibilityLabel={`${label}. ${hint}`}>
      <View style={styles.row}>
        <StatusPill label={label} tone={tone} />
      </View>
      <AppText variant="body" tone="secondary">
        {hint}
      </AppText>
    </Surface>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: spacing.xs },
});
