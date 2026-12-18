import { fireEvent, screen } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';

// Test lives outside src/app so Expo Router does not treat it as a route.
jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: jest.fn(async () => ({
    getFirstAsync: async () => ({ user_version: 0 }),
    execAsync: async () => undefined,
    withTransactionAsync: async (work: () => Promise<void>) => work(),
  })),
}));

describe('primary navigation', () => {
  it('shows the five primary destinations', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });

    expect(await screen.findByText('AutoMind')).toBeOnTheScreen();
    for (const label of ['Home', 'Diagnostics', 'Live Data', 'Garage', 'More']) {
      expect(screen.getByLabelText(label)).toBeOnTheScreen();
    }
  });

  it('switches to the garage destination', async () => {
    await renderRouter('./src/app', { initialUrl: '/' });
    await screen.findByText('AutoMind');

    await fireEvent.press(screen.getByLabelText('Garage'));

    expect(await screen.findByText('Your garage is empty')).toBeOnTheScreen();
  });
});
