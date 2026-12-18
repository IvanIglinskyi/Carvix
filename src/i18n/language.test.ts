import { DEFAULT_LANGUAGE, resolveLanguage } from './index';

describe('resolveLanguage', () => {
  it('keeps supported languages', () => {
    expect(resolveLanguage('uk')).toBe('uk');
    expect(resolveLanguage('en')).toBe('en');
    expect(resolveLanguage('ru')).toBe('ru');
  });

  it('falls back to Russian, the default, for unsupported or missing locales', () => {
    expect(DEFAULT_LANGUAGE).toBe('ru');
    expect(resolveLanguage('de')).toBe('ru');
    expect(resolveLanguage('')).toBe('ru');
    expect(resolveLanguage(null)).toBe('ru');
    expect(resolveLanguage(undefined)).toBe('ru');
  });
});
