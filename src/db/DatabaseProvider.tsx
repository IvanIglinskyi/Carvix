import type { SQLiteDatabase } from 'expo-sqlite';
import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { initDatabase } from './database';
import { AppText } from '@/components/AppText';
import { ErrorState } from '@/components/ErrorState';
import { Screen } from '@/components/Screen';
import { colors, spacing } from '@/theme/tokens';

type DatabaseStatus =
  { kind: 'loading' } | { kind: 'ready'; db: SQLiteDatabase } | { kind: 'error' };

const DatabaseContext = createContext<SQLiteDatabase | null>(null);

/**
 * Opens the database and applies migrations before any feature renders.
 * Children never see an unopened database.
 */
export function DatabaseProvider({ children }: { children: ReactNode }) {
  const { t } = useTranslation();
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<DatabaseStatus>({ kind: 'loading' });

  useEffect(() => {
    let active = true;
    initDatabase().then(
      (db) => {
        if (active) setStatus({ kind: 'ready', db });
      },
      () => {
        if (active) setStatus({ kind: 'error' });
      },
    );
    return () => {
      active = false;
    };
  }, [attempt]);

  const retry = useCallback(() => {
    setStatus({ kind: 'loading' });
    setAttempt((n) => n + 1);
  }, []);

  if (status.kind === 'ready') {
    return <DatabaseContext.Provider value={status.db}>{children}</DatabaseContext.Provider>;
  }

  if (status.kind === 'error') {
    return (
      <Screen>
        <ErrorState
          title={t('common.databaseError')}
          message={t('common.databaseErrorBody')}
          onRetry={retry}
        />
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={styles.loading}>
        <ActivityIndicator color={colors.accent} />
        <AppText tone="secondary">{t('common.loadingDatabase')}</AppText>
      </View>
    </Screen>
  );
}

/** Returns the opened database. Must be used under DatabaseProvider. */
export function useDatabase(): SQLiteDatabase {
  const db = useContext(DatabaseContext);
  if (!db) {
    throw new Error('useDatabase must be used inside DatabaseProvider');
  }
  return db;
}

const styles = StyleSheet.create({
  loading: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md },
});
