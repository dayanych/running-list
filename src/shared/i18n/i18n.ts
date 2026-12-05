import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

import {
  AppLocale,
  DEFAULT_LOCALE,
  isAppLocale,
  LOCALE_STORAGE_KEY,
  resolveInitialLocale,
  SUPPORTED_LOCALES,
} from './locale';
import en from './locales/en.json';
import ru from './locales/ru.json';

export const defaultNS = 'translation';

export const resources = {
  en: { translation: en },
  ru: { translation: ru },
} as const;

/**
 * Reads the language the user chose earlier on this device
 *
 * @returns Saved value, or null when nothing is saved or storage is blocked
 */
const readSavedLocale = (): string | null => {
  try {
    return window.localStorage.getItem(LOCALE_STORAGE_KEY);
  } catch {
    return null;
  }
};

/**
 * Remembers the chosen language on this device
 *
 * @param locale - Language to remember
 */
const saveLocale = (locale: AppLocale) => {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Blocked storage keeps the choice until the page is reloaded
  }
};

/**
 * Keeps the document language in step with the interface
 *
 * @param language - Current interface language
 */
const applyDocumentLanguage = (language: string) => {
  document.documentElement.lang = language;
};

const browserLanguages =
  navigator.languages.length > 0 ? navigator.languages : [navigator.language];

void i18next.use(initReactI18next).init({
  resources,
  lng: resolveInitialLocale({ saved: readSavedLocale(), browserLanguages }),
  fallbackLng: DEFAULT_LOCALE,
  supportedLngs: SUPPORTED_LOCALES,
  defaultNS,
  initAsync: false,
  interpolation: { escapeValue: false },
  react: { useSuspense: false },
});

applyDocumentLanguage(i18next.language);
i18next.on('languageChanged', applyDocumentLanguage);

/**
 * Returns the current interface language
 *
 * @returns Supported locale, English when the instance holds anything else
 */
export const getCurrentLocale = (): AppLocale =>
  isAppLocale(i18next.language) ? i18next.language : DEFAULT_LOCALE;

/**
 * Switches the interface language and remembers the choice
 *
 * @param locale - Language to switch to
 */
export const changeLocale = async (locale: AppLocale) => {
  saveLocale(locale);
  await i18next.changeLanguage(locale);
};

export { i18next as i18n };
