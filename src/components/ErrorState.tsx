import { useTranslation } from 'react-i18next';
import { StyleSheet, View } from 'react-native';

import { Button } from './Button';
import { EmptyState } from './EmptyState';
import { spacing } from '@/theme/tokens';

export interface ErrorStateProps {
  title: string;
  /** Already-translated, user-safe explanation. Never a raw exception message. */
  message: string;
  /** Recovery action. Omit only when no recovery is possible. */
  onRetry?: () => void;
}

export function ErrorState({ title, message, onRetry }: ErrorStateProps) {
  const { t } = useTranslation();
  return (
    <EmptyState title={title} body={message}>
      {onRetry ? (
        <View style={styles.actionWrap}>
          <Button label={t('common.retry')} onPress={onRetry} />
        </View>
      ) : null}
    </EmptyState>
  );
}

const styles = StyleSheet.create({
  actionWrap: { alignSelf: 'stretch', marginTop: spacing.md },
});
