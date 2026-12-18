import i18n from '@/i18n';

// Deterministic language for every test, regardless of the host machine's locale.
beforeAll(async () => {
  await i18n.changeLanguage('en');
});

// Native SQLite is not available under Jest. Tests that need the database mock it explicitly.
jest.mock('expo-sqlite', () => ({
  openDatabaseAsync: jest.fn(),
}));
