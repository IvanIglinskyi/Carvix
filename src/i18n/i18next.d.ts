// Typed translation keys: t('tabs.home') autocompletes; unknown keys fail to compile.
import type { Messages } from './locales/ru';

declare module 'i18next' {
  interface CustomTypeOptions {
    defaultNS: 'translation';
    resources: { translation: Messages };
  }
}
