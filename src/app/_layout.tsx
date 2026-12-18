import '@/i18n';

import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useTranslation } from 'react-i18next';

import { DatabaseProvider } from '@/db/DatabaseProvider';
import { colors } from '@/theme/tokens';

export default function RootLayout() {
  const { t } = useTranslation();
  return (
    <DatabaseProvider>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="vehicle/[id]" options={{ headerShown: false, presentation: 'modal' }} />
        <Stack.Screen
          name="simulator"
          options={{
            headerShown: true,
            title: t('simulator.title'),
            presentation: 'modal',
            headerStyle: { backgroundColor: colors.surface },
            headerTintColor: colors.textPrimary,
          }}
        />
      </Stack>
    </DatabaseProvider>
  );
}
