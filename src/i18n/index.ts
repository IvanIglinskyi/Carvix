import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { en } from './locales/en';
import { ru } from './locales/ru';
import { uk } from './locales/uk';

export const SUPPORTED_LANGUAGES = ['ru', 'uk', 'en'] as const;
export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number];

export const DEFAULT_LANGUAGE: SupportedLanguage = 'ru';

const resources = {
  ru: { translation: ru },
  uk: { translation: uk },
  en: { translation: en },
} as const;

export function resolveLanguage(languageCode: string | null | undefined): SupportedLanguage {
  const match = SUPPORTED_LANGUAGES.find((code) => code === languageCode);
  return match ?? DEFAULT_LANGUAGE;
}

export function detectDeviceLanguage(): SupportedLanguage {
  // getLocales() can be empty in some test/preview environments.
  const code = getLocales()[0]?.languageCode;
  return resolveLanguage(code);
}

// A dedicated instance; initReactI18next registers it for useTranslation().
const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources,
  lng: detectDeviceLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: [...SUPPORTED_LANGUAGES],
  interpolation: { escapeValue: false },
  returnNull: false,
});

export default i18n;
