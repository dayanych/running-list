import { isToday } from 'date-fns';
import { useTranslation } from 'react-i18next';

import type { WeekdayCode } from '@/shared/config/date.config';
import { settingsConfig } from '@/shared/config/settings.config';

interface Props {
  day: WeekdayCode;
  date: Date;
}

export const DayNameCell = ({ day, date }: Props) => {
  const { t } = useTranslation();
  const isCurrentDay = isToday(date);

  return (
    <div className="w-state flex flex-col items-center justify-center text-center">
      <span
        className={
          isCurrentDay
            ? 'type-weekday-current text-primary'
            : 'type-weekday text-ink-muted'
        }
      >
        {t(`weekdays.${day}`)}
      </span>
      {settingsConfig.showWeekDate && (
        <span
          className={
            isCurrentDay
              ? 'text-[0.625rem] font-medium leading-[0.875rem] text-ink-faint'
              : 'text-[0.625rem] font-normal leading-[0.875rem] text-ink-faint'
          }
        >
          {date.getDate()}
        </span>
      )}
    </div>
  );
};
