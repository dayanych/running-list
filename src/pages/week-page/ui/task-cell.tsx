import { KeyboardEvent, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { LuEllipsis, LuGripVertical } from 'react-icons/lu';

import { Task } from '@/entities/tasks';
import { cn } from '@/shared/lib';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  Input,
  TableCell,
} from '@/shared/ui';

import { useSortableRow } from '../lib/sortable-row-context';
import { useTaskCell } from '../lib/use-task-cell';
import { WEEK_ROW_FULL_CELL_CLASS_NAME } from './week-row-classes';

interface Props {
  task: Task;
  deleteTask: (taskId: string) => void;
  isDeletingTask: boolean;
}

export const TaskCell = ({ task, deleteTask, isDeletingTask }: Props) => {
  const { t } = useTranslation();
  const {
    updateTaskTitle,
    isUpdatingTaskTitle,
    copyTaskToNextWeek,
    isCopyingTask,
  } = useTaskCell();
  const [isRenaming, setIsRenaming] = useState(false);
  const [displayTitle, setDisplayTitle] = useState(task.title);
  const [draftTitle, setDraftTitle] = useState(task.title);
  const isFinishingRenameRef = useRef(false);
  const renameInputRef = useRef<HTMLInputElement>(null);
  const isTaskActionInProgress =
    isUpdatingTaskTitle || isCopyingTask || isDeletingTask;
  const sortableRow = useSortableRow();
  const dragHandle =
    sortableRow &&
    !sortableRow.isSortingDisabled &&
    !isRenaming &&
    !isTaskActionInProgress
      ? sortableRow
      : null;

  useEffect(() => {
    if (!isRenaming) return;

    const focusFrame = requestAnimationFrame(() => {
      renameInputRef.current?.focus();
      renameInputRef.current?.select();
    });

    return () => cancelAnimationFrame(focusFrame);
  }, [isRenaming]);

  useEffect(() => {
    setDisplayTitle(task.title);
  }, [task.title]);

  const startRenaming = () => {
    isFinishingRenameRef.current = false;
    setDraftTitle(displayTitle);
    setIsRenaming(true);
  };

  const finishRenaming = () => {
    if (isFinishingRenameRef.current) return;
    isFinishingRenameRef.current = true;

    const title = draftTitle.trim();
    setIsRenaming(false);

    if (!title || title === displayTitle) {
      setDraftTitle(displayTitle);
      return;
    }

    const previousTitle = displayTitle;

    setDisplayTitle(title);
    setDraftTitle(title);
    updateTaskTitle(
      { task, title },
      {
        onError: () => {
          setDisplayTitle(previousTitle);
          setDraftTitle(previousTitle);
        },
      },
    );
  };

  const handleRenameKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      finishRenaming();
    }

    if (event.key === 'Escape') {
      event.preventDefault();
      isFinishingRenameRef.current = true;
      setDraftTitle(displayTitle);
      setIsRenaming(false);
    }
  };

  return (
    <TableCell
      className={cn(
        // Zero max width lets the column shrink, so a long title is cut short
        // instead of pushing the days off the screen
        'sm:w-full sm:max-w-0',
        WEEK_ROW_FULL_CELL_CLASS_NAME,
        isTaskActionInProgress && 'cursor-not-allowed',
      )}
    >
      <div className="group relative flex min-h-[var(--state-block-height)] min-w-0 items-center">
        <div
          aria-hidden={isRenaming}
          className={cn(
            'flex min-w-0 flex-1 items-center gap-3 pr-3 transition-opacity duration-200 ease-out motion-reduce:transition-none',
            isRenaming ? 'pointer-events-none opacity-0' : 'opacity-100',
          )}
        >
          {dragHandle && (
            <button
              type="button"
              ref={dragHandle.setActivatorNodeRef}
              {...dragHandle.attributes}
              {...dragHandle.listeners}
              aria-label={t('task.reorderHandle', { title: task.title })}
              className={cn(
                'absolute -left-7 top-1/2 flex h-7 w-5 -translate-y-1/2 cursor-grab touch-manipulation items-center justify-center text-ink-faint opacity-0 outline-none transition-[color,opacity] duration-200 ease-out after:absolute after:inset-y-0 after:left-full after:w-2 hover:text-ink-secondary focus-visible:text-ink-secondary focus-visible:opacity-100 focus-visible:ring-2 focus-visible:ring-ring group-hover/row:opacity-100 motion-reduce:transition-none',
                dragHandle.isDragging && 'text-ink-secondary opacity-100',
              )}
            >
              <LuGripVertical
                aria-hidden="true"
                className="h-4 w-4"
                strokeWidth={1.5}
              />
            </button>
          )}
          <div
            {...dragHandle?.listeners}
            className={cn(
              'flex min-w-0 flex-1 items-center gap-3',
              dragHandle && 'cursor-grab touch-manipulation select-none',
            )}
          >
            <span
              className={cn(
                'type-task min-w-0 transition-colors duration-200 max-sm:line-clamp-2 max-sm:break-words sm:truncate',
                isUpdatingTaskTitle && 'task-title-saving',
              )}
              aria-busy={isUpdatingTaskTitle}
            >
              {displayTitle}
            </span>
            <span
              aria-hidden="true"
              className="min-w-8 flex-1 border-t border-dashed border-rule-faint opacity-70 transition-[border-color,opacity] duration-200 ease-out group-hover:border-rule group-hover:opacity-100 motion-reduce:transition-none max-sm:hidden"
            />
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={isTaskActionInProgress}
                className="pointer-events-none h-7 w-7 shrink-0 rounded-none text-ink-faint opacity-0 transition-[color,opacity] duration-200 ease-out hover:bg-transparent hover:text-ink-secondary focus-visible:pointer-events-auto focus-visible:opacity-100 focus-visible:ring-offset-0 group-hover:pointer-events-auto group-hover:opacity-100 data-[state=open]:pointer-events-auto data-[state=open]:opacity-100 motion-reduce:transition-none [@media(hover:none)]:pointer-events-auto [@media(hover:none)]:-mr-3 [@media(hover:none)]:h-10 [@media(hover:none)]:w-10 [@media(hover:none)]:text-ink-muted [@media(hover:none)]:opacity-100"
                aria-label={t('task.actions', { title: task.title })}
              >
                <LuEllipsis
                  aria-hidden="true"
                  className="h-[17px] w-[17px]"
                  strokeWidth={1.25}
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              onCloseAutoFocus={(event) => {
                if (!isRenaming) return;

                event.preventDefault();
                renameInputRef.current?.focus();
              }}
            >
              <DropdownMenuItem onSelect={startRenaming}>
                {t('task.rename')}
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => copyTaskToNextWeek(task)}>
                {t('task.copyToNextWeek')}
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem danger onSelect={() => deleteTask(task.id)}>
                {t('task.delete')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        <Input
          ref={renameInputRef}
          value={draftTitle}
          onChange={(event) => setDraftTitle(event.target.value)}
          onBlur={() => {
            if (isRenaming) finishRenaming();
          }}
          onKeyDown={handleRenameKeyDown}
          className={cn(
            'type-task absolute left-0 right-[3.25rem] top-0 z-10 h-full w-auto min-w-0 rounded-none border-x-0 border-y border-rule-faint border-t-transparent bg-transparent p-0 transition-[border-color,opacity] duration-200 ease-out focus-visible:border-b-input focus-visible:ring-0 motion-reduce:transition-none',
            isRenaming
              ? 'pointer-events-auto opacity-100'
              : 'pointer-events-none opacity-0',
          )}
          aria-label={t('task.renameInput')}
          aria-hidden={!isRenaming}
          tabIndex={isRenaming ? 0 : -1}
        />
      </div>
    </TableCell>
  );
};
