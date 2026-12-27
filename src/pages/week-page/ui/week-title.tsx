import { addWeeks } from 'date-fns';
import { type DateRange } from 'react-day-picker';
import { useTranslation } from 'react-i18next';
import { LuChevronLeft, LuChevronRight } from 'react-icons/lu';

import { cn, getEndOfAppWeek, getStartOfAppWeek } from '@/shared/lib';
import { Button, WeekPicker } from '@/shared/ui';

import type { WeekTransitionDirection } from '../lib/use-week-page';
import { useWeekTitle } from '../lib/use-week-title';

interface Props {
  startWeekDate: Date;
  transitionDirection: WeekTransitionDirection;
  onChange: (date: DateRange) => void;
}

export const WeekTitle = ({
  startWeekDate,
  transitionDirection,
  onChange,
}: Props) => {
  const { t } = useTranslation();
  const { formatTitle, formatMeta } = useWeekTitle();
  const weekStartTimestamp = startWeekDate.getTime();
  const transitionClassName = cn(
    transitionDirection === 'forward' && 'week-content-enter-forward',
    transitionDirection === 'backward' && 'week-content-enter-backward',
  );

  const changeWeek = (date: Date) => {
    const from = getStartOfAppWeek(date);
    onChange({ from, to: getEndOfAppWeek(from) });
  };

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        <p className="type-meta mb-2 text-ink-muted">
          <span
            key={weekStartTimestamp}
            className={cn('inline-block', transitionClassName)}
          >
            {formatMeta(startWeekDate)}
          </span>
        </p>
        <h1>
          <WeekPicker
            initialDate={startWeekDate}
            formatTitle={formatTitle}
            onChange={onChange}
            className="type-week block max-w-full text-balance"
            contentKey={weekStartTimestamp}
            contentClassName={transitionClassName}
          />
        </h1>
      </div>

      <nav
        aria-label={t('week.navigation')}
        className="flex shrink-0 items-center gap-3 sm:pb-0.5"
      >
        <Button
          type="button"
          variant="outline"
          className="type-key rounded-none px-4 text-ink-secondary"
          onClick={() => changeWeek(new Date())}
        >
          {t('week.today')}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="rounded-none text-ink-secondary"
          aria-label={t('week.previous')}
          onClick={() => changeWeek(addWeeks(startWeekDate, -1))}
        >
          <LuChevronLeft aria-hidden="true" className="h-5 w-5" />
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="rounded-none text-ink-secondary"
          aria-label={t('week.next')}
          onClick={() => changeWeek(addWeeks(startWeekDate, 1))}
        >
          <LuChevronRight aria-hidden="true" className="h-5 w-5" />
        </Button>
      </nav>
    </div>
  );
};
