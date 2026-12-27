import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { StatesDal } from '@/entities/states';
import { TasksDal, type TaskWithStates } from '@/entities/tasks';
import { useUser } from '@/shared/lib/hooks/use-user';
import { notify } from '@/shared/ui/toaster/notify';

import { insertTaskByOrder } from './insert-task-by-order';

const MAX_TITLE_LENGTH = 32;

/**
 * Clips a task title so that a long one cannot stretch a notification
 *
 * @param title - Task title as the user typed it
 * @returns The title, cut short with an ellipsis when it runs past the limit
 */
const shortenTitle = (title: string) =>
  title.length > MAX_TITLE_LENGTH
    ? `${title.slice(0, MAX_TITLE_LENGTH).trimEnd()}…`
    : title;

/**
 * Builds the cache key of the week a task belongs to, which may no longer be
 * the week on screen when the user undoes a deletion
 *
 * @param task - Deleted or restored task
 * @returns Query key of the task's week
 */
const getWeekQueryKey = ({ userId, year, week }: TaskWithStates) => [
  'getTasks',
  userId,
  year,
  week,
];

/**
 * Deletes tasks and offers to bring a deleted task back with its day marks
 *
 * @param tasks - Tasks of the displayed week
 * @returns The delete action and a check for a task being deleted
 */
export const useDeleteTask = (tasks: TaskWithStates[]) => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const user = useUser();
  const [deletingTaskId, setDeletingTaskId] = useState<string | null>(null);

  const { mutate: restoreTask } = useMutation({
    mutationFn: async (task: TaskWithStates): Promise<void> => {
      // Marks reference their task, so the task has to exist first. Both
      // writes are safe to repeat when the user retries after a failure
      await TasksDal.restoreTask(task);
      await StatesDal.restoreStates(task.states);
    },
    onSuccess: async (_result, task) => {
      const queryKey = getWeekQueryKey(task);

      queryClient.setQueryData<TaskWithStates[]>(queryKey, (oldData) =>
        insertTaskByOrder(oldData, task),
      );
      await queryClient.invalidateQueries({ queryKey });
    },
    onError: (_error, task) => {
      notify.error(t('week.restoreFailed'), {
        label: t('common.tryAgain'),
        onClick: () => restoreTask(task),
      });
    },
  });

  const { mutate: deleteTask, isPending: isDeletingTask } = useMutation({
    mutationFn: async (taskId: string) => {
      if (!user) throw new Error('User is not loaded');

      const deletedTask = tasks.find((task) => task.id === taskId);

      setDeletingTaskId(taskId);
      await TasksDal.deleteTask(taskId, user.id);
      return deletedTask;
    },
    onSuccess: (deletedTask) => {
      if (!deletedTask) {
        notify.success(t('week.taskDeleted'));
        return;
      }

      queryClient.setQueryData<TaskWithStates[]>(
        getWeekQueryKey(deletedTask),
        (oldData) => oldData?.filter(({ id }) => id !== deletedTask.id),
      );
      notify.success(
        t('week.taskDeletedNamed', { title: shortenTitle(deletedTask.title) }),
        { label: t('toast.undo'), onClick: () => restoreTask(deletedTask) },
      );
    },
    onSettled: () => {
      setDeletingTaskId(null);
    },
  });

  const isTaskDeleting = useCallback(
    (taskId: string) => isDeletingTask && deletingTaskId === taskId,
    [deletingTaskId, isDeletingTask],
  );

  return { deleteTask, isTaskDeleting };
};
