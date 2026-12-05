import {
  type DragEndEvent,
  type DragStartEvent,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { sortableKeyboardCoordinates } from '@dnd-kit/sortable';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  reorderTasks,
  type TaskOrderChange,
  TasksDal,
  type TaskWithStates,
} from '@/entities/tasks';
import { trackEvent } from '@/shared/lib/analytics';
import { useUser } from '@/shared/lib/hooks/use-user';
import { useWeeksParams } from '@/shared/lib/hooks/use-weeks-params';
import { notify } from '@/shared/ui/toaster/notify';

import { createReorderAnnouncements } from './create-reorder-announcements';
import {
  applyOptimisticOrder,
  type OptimisticOrderSnapshot,
  rollbackOptimisticOrder,
} from './optimistic-task-order';
import { restrictToVerticalBounds } from './restrict-to-vertical-bounds';

const MOUSE_ACTIVATION_DISTANCE_PX = 4;
const TOUCH_ACTIVATION_DELAY_MS = 250;
const TOUCH_ACTIVATION_TOLERANCE_PX = 5;
const MODIFIERS = [restrictToVerticalBounds];

interface DroppedOrder {
  base: TaskWithStates[];
  tasks: TaskWithStates[];
}

interface SaveOrderVariables {
  changes: TaskOrderChange[];
  snapshot: OptimisticOrderSnapshot<TaskWithStates>;
}

/**
 * Wires drag and drop reordering of the week's task rows: sensors, screen
 * reader messages, the dropped order shown at once and saving in the background
 *
 * @param tasks - Tasks of the week from the cache
 * @returns Tasks in display order, props for DndContext and the dragged task id
 */
export const useTaskReorder = (tasks: TaskWithStates[]) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const user = useUser();
  const { year, week } = useWeeksParams();
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const [droppedOrder, setDroppedOrder] = useState<DroppedOrder | null>(null);

  // The cache re-renders the table a tick after the drop, so the dropped
  // order is shown from local state until the cache's own data arrives
  if (droppedOrder && droppedOrder.base !== tasks) {
    setDroppedOrder(null);
  }

  const orderedTasks =
    droppedOrder?.base === tasks ? droppedOrder.tasks : tasks;
  const queryKey = useMemo(
    () => ['getTasks', user?.id, year, week],
    [user?.id, year, week],
  );

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: { distance: MOUSE_ACTIVATION_DISTANCE_PX },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: TOUCH_ACTIVATION_DELAY_MS,
        tolerance: TOUCH_ACTIVATION_TOLERANCE_PX,
      },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const accessibility = useMemo(
    () => ({
      announcements: createReorderAnnouncements(orderedTasks, {
        pickedUp: (values) => t('reorder.pickedUp', { ...values }),
        movedTo: (values) => t('reorder.movedTo', { ...values }),
        droppedAt: (values) => t('reorder.droppedAt', { ...values }),
        cancelled: (values) => t('reorder.cancelled', { ...values }),
      }),
      screenReaderInstructions: { draggable: t('reorder.instructions') },
    }),
    [orderedTasks, t],
  );

  const { mutate: saveOrder } = useMutation({
    mutationFn: async ({ changes }: SaveOrderVariables) => {
      if (!user) throw new Error('User is not loaded');

      await TasksDal.updateTaskOrders(user.id, changes);
    },
    onSuccess: () => {
      trackEvent('task_reordered');
    },
    onError: (_error, { snapshot }) => {
      // When something else replaced the cache after the drop, the rollback
      // is skipped and the refetch below restores the saved order
      rollbackOptimisticOrder(queryClient, queryKey, snapshot);
      notify.error(t('week.reorderFailed'));
      void queryClient.invalidateQueries({ queryKey });
    },
  });

  const handleDragStart = ({ active }: DragStartEvent) => {
    setActiveTaskId(String(active.id));
  };

  const handleDragCancel = () => {
    setActiveTaskId(null);
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveTaskId(null);

    if (!over) return;

    const { tasks: reordered, changes } = reorderTasks(
      queryClient.getQueryData<TaskWithStates[]>(queryKey) ?? tasks,
      String(active.id),
      String(over.id),
    );

    if (changes.length === 0) return;

    // Committed in the same render as dnd-kit's end-of-drag reset, so rows
    // never flash back to the old order and keyboard focus can be restored
    setDroppedOrder({ base: tasks, tasks: reordered });
    void queryClient.cancelQueries({ queryKey });
    const snapshot = applyOptimisticOrder(queryClient, queryKey, reordered);
    saveOrder({ changes, snapshot });
  };

  return {
    orderedTasks,
    sensors,
    modifiers: MODIFIERS,
    accessibility,
    activeTaskId,
    handleDragStart,
    handleDragEnd,
    handleDragCancel,
  };
};
