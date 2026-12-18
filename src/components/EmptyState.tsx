import type { ReactNode } from 'react';
import { StyleSheet, View, type ViewProps } from 'react-native';

import { AppText } from './AppText';
import { spacing } from '@/theme/tokens';

export interface EmptyStateProps extends ViewProps {
  title: string;
  body?: string;
  children?: ReactNode;
}

export function EmptyState({ title, body, children, style, ...rest }: EmptyStateProps) {
  return (
    <View {...rest} style={[styles.container, style]}>
      <AppText variant="title" weight="semibold" style={styles.center}>
        {title}
      </AppText>
      {body ? (
        <AppText variant="body" tone="secondary" style={styles.center}>
          {body}
        </AppText>
      ) : null}
      {children ? <View style={styles.action}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.sm,
    paddingVertical: spacing.xxl,
    paddingHorizontal: spacing.lg,
  },
  center: { textAlign: 'center' },
  action: { marginTop: spacing.md, alignSelf: 'stretch' },
});
