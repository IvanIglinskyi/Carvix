import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

// Test lives outside src/app so Expo Router does not treat it as a route.
// expo-sqlite is backed by real SQLite (node:sqlite) so migrations and queries actually run.
import type { openTestDatabase as OpenTestDatabase } from '@/test/sqlite-test-db';

jest.mock('expo-sqlite', () => {
  const { openTestDatabase } = jest.requireActual<{
    openTestDatabase: typeof OpenTestDatabase;
  }>('@/test/sqlite-test-db');
  return {
    openDatabaseAsync: async () => {
      const testDb = openTestDatabase();
      return {
        ...testDb.executor,
        execAsync: async (sql: string) => testDb.exec(sql),
        getFirstAsync: testDb.executor.getFirstAsync,
      };
    },
  };
});

describe('primary navigation', () => {
  it('shows the five primary destinations', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });

    expect(await screen.findByText('AutoMind')).toBeOnTheScreen();
    for (const label of ['Home', 'Diagnostics', 'Live Data', 'Garage', 'More']) {
      expect(screen.getByLabelText(label)).toBeOnTheScreen();
    }
  });

  it('switches to the garage destination and shows its empty state', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    await screen.findByText('AutoMind');

    await fireEvent.press(screen.getByLabelText('Garage'));

    expect(await screen.findByText('Your garage is empty')).toBeOnTheScreen();
  });

  it('adds a vehicle from the garage; the first one becomes the current vehicle', async () => {
    await renderRouter('./src/app', { initialUrl: '/garage' });
    await screen.findByText('Your garage is empty');

    await fireEvent.press(screen.getByRole('button', { name: 'Add vehicle' }));
    await screen.findByText('New vehicle');
    await fireEvent.changeText(screen.getByLabelText('Make'), 'Toyota');
    await fireEvent.changeText(screen.getByLabelText('Model'), 'Camry');
    await fireEvent.changeText(screen.getByLabelText('Model year'), '2019');
    await fireEvent.press(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Selected')).toBeOnTheScreen();
    expect(screen.getByText('Toyota Camry')).toBeOnTheScreen();
  });
});
