import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ReactNode, useMemo } from 'react';

import { cn } from '@/shared/lib';
import { TableRow } from '@/shared/ui';

import { SortableRowContext } from '../lib/sortable-row-context';
import { WEEK_ROW_CLASS_NAME } from './week-row-classes';

interface Props {
  taskId: string;
  disabled: boolean;
  children: ReactNode;
}

const ROW_TRANSITION = {
  duration: 200,
  easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
};

/**
 * Task row that moves as one piece, title and day marks together, while it
 * is dragged to a new position
 *
 * @param props - Task id, whether dragging is off, and the row's cells
 * @returns The table row with drag handle props for its cells
 */
export const SortableTaskRow = ({ taskId, disabled, children }: Props) => {
  const isReducedMotion = useMemo(
    () => window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: taskId,
    disabled,
    transition: isReducedMotion ? null : ROW_TRANSITION,
  });

  const sortableRow = useMemo(
    () => ({
      attributes,
      listeners,
      setActivatorNodeRef,
      isDragging,
      isSortingDisabled: disabled,
    }),
    [attributes, listeners, setActivatorNodeRef, isDragging, disabled],
  );

  return (
    <SortableRowContext.Provider value={sortableRow}>
      <TableRow
        ref={setNodeRef}
        style={{ transform: CSS.Translate.toString(transform), transition }}
        className={cn(
          'group/row border-b-0',
          WEEK_ROW_CLASS_NAME,
          'max-sm:border-b max-sm:border-rule-faint max-sm:pb-2 max-sm:pt-1',
          isDragging &&
            // Hairlines are inset shadows on the cells, so they travel with the
            // row; collapsed table borders would stay behind on the grid
            'relative z-10 hover:bg-transparent [&>td]:bg-background sm:[&>td]:shadow-[inset_0_1px_0_var(--border),inset_0_-1px_0_var(--border)]',
          // The stacked phone row draws the same hairlines around itself, since
          // cell shadows would also cut between the title and its days
          isDragging &&
            'max-sm:border-transparent max-sm:bg-background max-sm:shadow-[0_-1px_0_var(--border),0_1px_0_var(--border)]',
        )}
      >
        {children}
      </TableRow>
    </SortableRowContext.Provider>
  );
};
