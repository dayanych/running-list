import { format } from 'date-fns';
import { DateRange } from 'react-day-picker';
import { useTranslation } from 'react-i18next';

import { dateConfig } from '@/shared/config/date.config';
import { useDateLocale } from '@/shared/i18n';
import { getAppWeek, getAppWeekYear } from '@/shared/lib/week';

export const useWeekTitle = () => {
  const { t } = useTranslation();
  const locale = useDateLocale();

  const formatTitle = (date: DateRange) => {
    if (!date.from || !date.to) return '';

    return `${format(date.from, dateConfig.formatWeekTitle, { locale })} — ${format(
      date.to,
      dateConfig.formatWeekTitle,
      { locale },
    )}`;
  };

  const formatMeta = (date: Date) =>
    t('week.meta', { week: getAppWeek(date), year: getAppWeekYear(date) });

  return {
    formatTitle,
    formatMeta,
  };
};
