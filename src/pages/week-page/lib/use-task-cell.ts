import { useMutation, useQueryClient } from '@tanstack/react-query';
import { addWeeks } from 'date-fns';
import { useTranslation } from 'react-i18next';

import {
  getCopyBlockReason,
  Task,
  TasksDal,
  TaskWithStates,
} from '@/entities/tasks';
import { settingsConfig } from '@/shared/config/settings.config';
import {
  getAppWeek,
  getAppWeekYear,
  getStartDateOfAppWeek,
} from '@/shared/lib';
import { trackEvent } from '@/shared/lib/analytics';
import { useUser } from '@/shared/lib/hooks/use-user';
import { useWeeksParams } from '@/shared/lib/hooks/use-weeks-params';
import { notify } from '@/shared/ui/toaster/notify';

export const useTaskCell = () => {
  const queryClient = useQueryClient();
  const { t } = useTranslation();
  const user = useUser();
  const { year, week } = useWeeksParams();
  const queryKey = ['getTasks', user?.id, year, week];

  const updateOldData = (updatedTask: Task) => {
    queryClient.setQueryData(
      queryKey,
      (oldData: TaskWithStates[] | undefined) => {
        if (!oldData) return oldData;

        return oldData.map((task) =>
          task.id === updatedTask.id
            ? {
                ...task,
                title: updatedTask.title,
              }
            : task,
        );
      },
    );
  };

  const { mutate: updateTaskTitle, isPending: isUpdatingTaskTitle } =
    useMutation({
      mutationFn: async ({ task, title }: { task: Task; title: string }) => {
        if (task.title === title) {
          return task;
        }
        const updatedTask = await TasksDal.updateTask({ ...task, title });
        return updatedTask;
      },
      onSuccess: (updatedTask) => {
        updateOldData(updatedTask);
      },
      onError: () => {
        notify.error(t('week.renameFailed'));
      },
    });

  const { mutate: copyTaskToNextWeek, isPending: isCopyingTask } = useMutation({
    mutationFn: async (task: Task) => {
      const nextWeekDate = addWeeks(
        getStartDateOfAppWeek(task.week, task.year),
        1,
      );

      const week = getAppWeek(nextWeekDate);
      const year = getAppWeekYear(nextWeekDate);
      // Read from the server, since next week may not be loaded yet or may
      // have changed on another device
      const nextWeekTasks = await TasksDal.getTasksByUserIdYearWeek(
        task.userId,
        year,
        week,
      );
      const blockReason = getCopyBlockReason(
        nextWeekTasks,
        task.title,
        settingsConfig.maxTasksPerWeek,
      );

      if (blockReason) return { blockReason, week };

      const copiedTask = await TasksDal.createTask({
        title: task.title,
        userId: task.userId,
        color: task.color,
        week,
        year,
      });

      return { copiedTask };
    },
    onSuccess: async ({ blockReason, week: blockedWeek, copiedTask }) => {
      if (blockReason) {
        notify.info(
          blockReason === 'duplicate'
            ? t('week.copyDuplicate', { week: blockedWeek })
            : t('week.copyLimit', {
                week: blockedWeek,
                count: settingsConfig.maxTasksPerWeek,
              }),
        );
        return;
      }

      trackEvent('task_copied');

      await queryClient.invalidateQueries({
        queryKey: [
          'getTasks',
          copiedTask.userId,
          copiedTask.year,
          copiedTask.week,
        ],
      });

      notify.success(t('week.copied', { week: copiedTask.week }));
    },
  });

  return {
    updateTaskTitle,
    isUpdatingTaskTitle,
    copyTaskToNextWeek,
    isCopyingTask,
  };
};
