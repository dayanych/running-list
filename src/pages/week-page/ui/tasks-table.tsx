import { closestCenter, DndContext } from '@dnd-kit/core';
import {
  SortableContext,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { flexRender } from '@tanstack/react-table';
import { memo, useEffect, useMemo, useState } from 'react';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { LuLoaderCircle, LuRotateCw } from 'react-icons/lu';

import { State } from '@/entities/states/model/types/state.type';
import { Task } from '@/entities/tasks/model/types/task.type';
import { cn } from '@/shared/lib';
import {
  Button,
  EmptyDescription,
  EmptyTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/shared/ui';

import { getEmptyStateMessageKey, useTaskReorder, useTasksTable } from '../lib';
import type { WeekTransitionDirection } from '../lib/use-week-page';
import { SortableTaskRow } from './sortable-task-row';
import {
  WEEK_ROW_CLASS_NAME,
  WEEK_ROW_FULL_CELL_CLASS_NAME,
} from './week-row-classes';

export interface TaskWithStates extends Task {
  states: State[];
}

interface Props {
  data: TaskWithStates[];
  startWeekDate: Date;
  transitionDirection: WeekTransitionDirection;
  loading?: boolean;
  error?: boolean;
  retrying?: boolean;
  onRetry?: () => void;
}

const SKELETON_TASK_WIDTHS = ['42%', '58%', '36%', '51%', '45%'];
const PHONE_SKELETON_ROWS = 3;
const SKELETON_TRANSITION_MS = 320;

const TasksTable = ({
  data,
  startWeekDate,
  transitionDirection,
  loading,
  error,
  retrying,
  onRetry,
}: Props) => {
  const {
    orderedTasks,
    sensors,
    modifiers,
    accessibility,
    activeTaskId,
    handleDragStart,
    handleDragEnd,
    handleDragCancel,
  } = useTaskReorder(data);
  const { columns, table, isTaskDeleting } = useTasksTable(
    orderedTasks,
    startWeekDate,
  );
  const taskIds = useMemo(
    () => orderedTasks.map((task) => task.id),
    [orderedTasks],
  );
  const isSortingDisabled = orderedTasks.length < 2;
  const weekStartTimestamp = startWeekDate.getTime();
  const { t } = useTranslation();
  const emptyStateMessageKey = useMemo(
    () => getEmptyStateMessageKey(),
    [weekStartTimestamp],
  );
  const [showLoadingOverlay, setShowLoadingOverlay] = useState(
    Boolean(loading),
  );
  const [isLoadingOverlayVisible, setIsLoadingOverlayVisible] = useState(
    Boolean(loading),
  );

  useEffect(() => {
    let visibilityFrame = 0;
    let hideTimer = 0;

    if (loading) {
      setShowLoadingOverlay(true);
      visibilityFrame = requestAnimationFrame(() => {
        setIsLoadingOverlayVisible(true);
      });
    } else {
      setIsLoadingOverlayVisible(false);
      hideTimer = window.setTimeout(() => {
        setShowLoadingOverlay(false);
      }, SKELETON_TRANSITION_MS);
    }

    return () => {
      cancelAnimationFrame(visibilityFrame);
      window.clearTimeout(hideTimer);
    };
  }, [loading]);

  return (
    <div
      className={cn(
        'relative',
        transitionDirection === 'forward' && 'week-content-enter-forward',
        transitionDirection === 'backward' && 'week-content-enter-backward',
        activeTaskId && 'cursor-grabbing [&_*]:cursor-grabbing',
        // Room for the three skeleton rows a phone shows, so they do not run
        // over the task field below
        showLoadingOverlay && 'max-sm:min-h-[21.75rem]',
      )}
    >
      <DndContext
        sensors={sensors}
        modifiers={modifiers}
        accessibility={accessibility}
        collisionDetection={closestCenter}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onDragCancel={handleDragCancel}
      >
        <Table
          aria-busy={loading}
          // The left gutter inside the scroll wrapper keeps row drag handles
          // from being clipped; it matches the page container padding
          // On phones the week fits the screen, so nothing scrolls inside the
          // table and the weekday header can stick to the page
          // The spare edges leave room for the drag handle on the left and for
          // the focus ring of the last day and the last row
          containerClassName="-mb-1 -ml-8 w-[calc(100%+2.25rem)] pb-1 pl-8 pr-1 max-sm:overflow-visible"
          className="max-sm:block"
        >
          {/* The negative offset scrolls the task count away and keeps the days */}
          <TableHeader className="bg-background max-sm:sticky max-sm:-top-6 max-sm:z-20 max-sm:block [&_tr]:border-rule">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className={WEEK_ROW_CLASS_NAME}>
                {headerGroup.headers.map((header) => {
                  const isTaskColumn = header.column.id === 'taskList';

                  return (
                    <TableHead
                      key={header.id}
                      className={cn(
                        'type-eyebrow h-12 p-0 text-ink-muted',
                        isTaskColumn && 'w-full text-left max-sm:h-6',
                        isTaskColumn && WEEK_ROW_FULL_CELL_CLASS_NAME,
                        !isTaskColumn &&
                          'max-sm:flex max-sm:items-center max-sm:justify-center',
                      )}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody className="border-none max-sm:block">
            {error && (
              <TableRow
                className={cn(
                  'border-rule hover:bg-transparent',
                  WEEK_ROW_CLASS_NAME,
                )}
              >
                <TableCell
                  className={cn(
                    'h-64 align-top',
                    WEEK_ROW_FULL_CELL_CLASS_NAME,
                  )}
                >
                  <div
                    role="alert"
                    className="flex max-w-md flex-col items-start gap-2 pt-12 text-left sm:pt-20"
                  >
                    <EmptyTitle>{t('week.loadError')}</EmptyTitle>
                    <EmptyDescription>
                      {t('week.checkConnection')}
                    </EmptyDescription>
                    {onRetry && (
                      <Button
                        type="button"
                        variant="outline"
                        className="type-key mt-4 h-9 gap-2 rounded-none px-4 hover:border-primary"
                        disabled={retrying}
                        onClick={onRetry}
                      >
                        {retrying ? (
                          <LuLoaderCircle
                            className="h-3.5 w-3.5 animate-spin"
                            aria-hidden="true"
                          />
                        ) : (
                          <LuRotateCw
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        )}
                        {retrying ? t('week.retrying') : t('common.tryAgain')}
                      </Button>
                    )}
                  </div>
                </TableCell>
                {table
                  .getAllLeafColumns()
                  .slice(1)
                  .map((column) => (
                    <TableCell
                      key={column.id}
                      aria-hidden="true"
                      className="h-64 max-sm:hidden"
                    />
                  ))}
              </TableRow>
            )}
            {!loading && !error && table.getRowModel().rows?.length === 0 && (
              <TableRow
                className={cn(
                  'border-rule hover:bg-transparent',
                  WEEK_ROW_CLASS_NAME,
                )}
              >
                <TableCell
                  className={cn(
                    'h-64 align-top',
                    WEEK_ROW_FULL_CELL_CLASS_NAME,
                  )}
                >
                  <div className="flex max-w-md flex-col items-start gap-2 pt-12 text-left sm:pt-20">
                    <EmptyTitle>{t('week.emptyTitle')}</EmptyTitle>
                    <EmptyDescription>
                      {t(emptyStateMessageKey)}
                    </EmptyDescription>
                  </div>
                </TableCell>
                {table
                  .getAllLeafColumns()
                  .slice(1)
                  .map((column) => (
                    <TableCell
                      key={column.id}
                      aria-hidden="true"
                      className="h-64 max-sm:hidden"
                    />
                  ))}
              </TableRow>
            )}
            {table.getRowModel().rows?.length > 0 && (
              <TableRow className="border-b-0 max-sm:hidden">
                <TableCell colSpan={columns.length} className="h-4" />
              </TableRow>
            )}
            <SortableContext
              items={taskIds}
              strategy={verticalListSortingStrategy}
            >
              {table.getRowModel().rows.map((row) => (
                <SortableTaskRow
                  key={row.id}
                  taskId={row.id}
                  disabled={isSortingDisabled || isTaskDeleting(row.id)}
                >
                  {row.getVisibleCells().map((cell) => (
                    <React.Fragment key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext(),
                      )}
                    </React.Fragment>
                  ))}
                </SortableTaskRow>
              ))}
            </SortableContext>
          </TableBody>
        </Table>
      </DndContext>

      {showLoadingOverlay && (
        <div
          aria-hidden="true"
          className={cn(
            'pointer-events-none absolute inset-x-0 top-[4.5rem] z-10 bg-background transition-opacity ease-out motion-reduce:transition-none sm:top-12 sm:pt-4',
            isLoadingOverlayVisible ? 'opacity-100' : 'opacity-0',
          )}
          style={{ transitionDuration: `${SKELETON_TRANSITION_MS}ms` }}
        >
          {SKELETON_TASK_WIDTHS.map((width, rowIndex) => (
            <div
              key={width}
              className={cn(
                'grid grid-cols-7 items-center max-sm:pb-2 max-sm:pt-1 sm:grid-cols-[minmax(0,1fr)_repeat(7,var(--state-block-width))]',
                rowIndex >= PHONE_SKELETON_ROWS && 'max-sm:hidden',
              )}
            >
              <div className="h-state flex min-w-0 items-center gap-3 pr-3 max-sm:col-span-7">
                <span
                  className="skeleton-soft h-4 shrink-0 bg-rule"
                  style={{ width }}
                />
                <span className="flex-1 border-t border-dashed border-rule-faint opacity-50 max-sm:hidden" />
              </div>
              {Array.from({ length: 7 }, (_, columnIndex) => (
                <div
                  key={columnIndex}
                  className="h-state w-state flex items-center justify-center"
                >
                  <span className="skeleton-soft h-6 w-6 bg-rule-faint" />
                </div>
              ))}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const MemoizedTasksTable = memo(TasksTable);

export { MemoizedTasksTable as TasksTable };
