import { format } from 'date-fns';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuTrash2 } from 'react-icons/lu';

import { StateStatus } from '@/entities/states/model/constants/state-status';
import { State } from '@/entities/states/model/types/state.type';
import { useDateLocale } from '@/shared/i18n';
import { cn } from '@/shared/lib';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  TableCell,
} from '@/shared/ui';

import { useStateCell } from '../lib/use-state-cell';

interface Props {
  date: Date;
  state: State | null;
  taskId: string;
  taskTitle: string;
  isLoading?: boolean;
}

const MENU_ICON_SIZE = 20;
const ICON_EXIT_DURATION_MS = 160;

const STATE_ICON_SRC: Record<StateStatus, string> = {
  [StateStatus.Empty]: '/icons/01-empty.svg',
  [StateStatus.Completed]: '/icons/02-completed.svg',
  [StateStatus.PartiallyCompleted]: '/icons/03-half-done.svg',
  [StateStatus.Delayed]: '/icons/04-moved.svg',
  [StateStatus.Failed]: '/icons/05-cancelled.svg',
};

const getStateIcon = (status: StateStatus, size: number) => (
  <img
    src={STATE_ICON_SRC[status]}
    width={size}
    height={size}
    alt=""
    aria-hidden="true"
  />
);

export const StateCell = ({
  date,
  state,
  taskId,
  taskTitle,
  isLoading,
}: Props) => {
  const status = state?.status ?? null;
  const [displayedStatus, setDisplayedStatus] = useState(status);

  if (status !== null && displayedStatus !== status) {
    setDisplayedStatus(status);
  }

  const isIconExiting = status === null && displayedStatus !== null;

  useEffect(() => {
    if (!isIconExiting) return;

    const isReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    const hideTimer = window.setTimeout(
      () => setDisplayedStatus(null),
      isReducedMotion ? 0 : ICON_EXIT_DURATION_MS,
    );

    return () => window.clearTimeout(hideTimer);
  }, [isIconExiting]);

  const { updateStatus, deleteState, isStateMutationPending } = useStateCell(
    date,
    state,
    taskId,
  );
  const isDisabled = isLoading || isStateMutationPending;

  const { t } = useTranslation();
  const locale = useDateLocale();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const statusItems = useMemo(
    () => [
      {
        status: StateStatus.Empty,
        icon: getStateIcon(StateStatus.Empty, MENU_ICON_SIZE),
        label: t('status.empty'),
        onclick: () => updateStatus(StateStatus.Empty),
      },
      {
        status: StateStatus.Completed,
        icon: getStateIcon(StateStatus.Completed, MENU_ICON_SIZE),
        label: t('status.completed'),
        onclick: () => updateStatus(StateStatus.Completed),
      },
      {
        status: StateStatus.PartiallyCompleted,
        icon: getStateIcon(StateStatus.PartiallyCompleted, MENU_ICON_SIZE),
        label: t('status.partiallyCompleted'),
        onclick: () => updateStatus(StateStatus.PartiallyCompleted),
      },
      {
        status: StateStatus.Delayed,
        icon: getStateIcon(StateStatus.Delayed, MENU_ICON_SIZE),
        label: t('status.delayed'),
        onclick: () => updateStatus(StateStatus.Delayed),
      },
      {
        status: StateStatus.Failed,
        icon: getStateIcon(StateStatus.Failed, MENU_ICON_SIZE),
        label: t('status.failed'),
        onclick: () => updateStatus(StateStatus.Failed),
      },
    ],
    [t, updateStatus],
  );

  const statusLabel =
    statusItems.find((item) => item.status === status)?.label ??
    t('status.none');
  const cellLabel = t('status.cell', {
    title: taskTitle,
    day: format(date, 'EEEE, d MMMM', { locale }),
    status: statusLabel,
  });

  return (
    <DropdownMenu
      open={isMenuOpen}
      onOpenChange={(isOpen) => setIsMenuOpen(isOpen && !isDisabled)}
    >
      <TableCell className={cn('h-state w-state', state && 'bg-background')}>
        {/* While a mark is saving the button stays focusable, so the keyboard
            does not lose its place in the week */}
        <DropdownMenuTrigger
          type="button"
          aria-label={cellLabel}
          aria-disabled={isDisabled}
          className={cn(
            'h-state group relative flex w-full items-center justify-center focus-visible:z-10 data-[state=open]:bg-accent',
            isDisabled ? 'cursor-not-allowed' : 'cursor-pointer',
          )}
        >
          {/* TODO: Update loading state */}
          {displayedStatus !== null ? (
            <span
              key={displayedStatus}
              className={cn(
                'flex items-center justify-center',
                isIconExiting ? 'state-icon-exit' : 'state-icon-enter',
              )}
            >
              {getStateIcon(displayedStatus, 39)}
            </span>
          ) : (
            <span className="state-dot-enter flex items-center justify-center">
              <span
                aria-hidden="true"
                className="h-[3px] w-[3px] rounded-full bg-anchor opacity-[0.35] transition-[opacity,transform] duration-200 ease-out group-hover:scale-110 group-hover:opacity-70 motion-reduce:transform-none motion-reduce:transition-none"
              />
            </span>
          )}
        </DropdownMenuTrigger>
      </TableCell>
      <DropdownMenuContent align="start" aria-label={t('status.menuLabel')}>
        <DropdownMenuRadioGroup value={state ? String(state.status) : ''}>
          {statusItems.map((item) => (
            <DropdownMenuRadioItem
              key={item.status}
              value={String(item.status)}
              onSelect={item.onclick}
              disabled={isDisabled}
            >
              <div className="flex h-5 w-5 shrink-0 items-center justify-center">
                {item.icon}
              </div>
              {item.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        {state && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={deleteState}
              disabled={isDisabled}
              danger
            >
              <div className="flex h-5 w-5 shrink-0 items-center justify-center">
                <LuTrash2 size={16} strokeWidth={1.5} aria-hidden="true" />
              </div>
              {t('status.delete')}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
