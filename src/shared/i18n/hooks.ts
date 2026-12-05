import type { Locale } from 'date-fns';
import { enUS, ru } from 'date-fns/locale';
import { useTranslation } from 'react-i18next';

import { AppLocale, DEFAULT_LOCALE, isAppLocale } from './locale';

const DATE_LOCALES: Record<AppLocale, Locale> = { en: enUS, ru };

/**
 * Maps an interface language to its date-fns locale
 *
 * @param locale - Interface language
 * @returns Locale for formatting dates
 */
export const getDateLocale = (locale: AppLocale): Locale =>
  DATE_LOCALES[locale];

/**
 * Returns the current interface language and re-renders when it changes
 *
 * @returns Current interface language
 */
export const useAppLocale = (): AppLocale => {
  const { i18n } = useTranslation();

  return isAppLocale(i18n.language) ? i18n.language : DEFAULT_LOCALE;
};

/**
 * Returns the date-fns locale of the current interface language
 *
 * @returns Locale for formatting dates
 */
export const useDateLocale = (): Locale => getDateLocale(useAppLocale());
