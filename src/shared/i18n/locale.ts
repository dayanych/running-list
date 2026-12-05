export type AppLocale = 'en' | 'ru';

export const SUPPORTED_LOCALES: readonly AppLocale[] = ['en', 'ru'];

export const DEFAULT_LOCALE: AppLocale = 'en';

export const LOCALE_STORAGE_KEY = 'running-list:locale';

interface InitialLocaleInput {
  saved: string | null;
  browserLanguages: readonly string[];
}

/**
 * Checks whether a value is one of the interface languages
 *
 * @param value - Value to check
 * @returns True for a supported locale code
 */
export const isAppLocale = (value: unknown): value is AppLocale =>
  SUPPORTED_LOCALES.includes(value as AppLocale);

/**
 * Picks the interface language on start: the saved choice first, then the
 * first browser language, then English
 *
 * @param input - Saved choice and the browser languages in preference order
 * @returns Locale to start the interface in
 */
export const resolveInitialLocale = ({
  saved,
  browserLanguages,
}: InitialLocaleInput): AppLocale => {
  if (isAppLocale(saved)) return saved;

  const [firstLanguage] = browserLanguages;
  const baseLanguage = firstLanguage?.toLowerCase().split('-')[0];

  return baseLanguage === 'ru' ? 'ru' : DEFAULT_LOCALE;
};
