import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { useMemo } from 'react';

import { State } from '@/entities/states/model/types/state.type';

import { TaskWithStates } from '../ui/tasks-table';
import { getTasksColumns } from './get-tasks-columns';
import { useDeleteTask } from './use-delete-task';

const daysMap = ['su', 'mo', 'tu', 'we', 'th', 'fr', 'sa'];

const dayStatus: {
  [key: string]: { date: Date | null; state: State | null };
} = {
  mo: {
    date: null,
    state: null,
  },
  tu: {
    date: null,
    state: null,
  },
  we: {
    date: null,
    state: null,
  },
  th: {
    date: null,
    state: null,
  },
  fr: {
    date: null,
    state: null,
  },
  sa: {
    date: null,
    state: null,
  },
  su: {
    date: null,
    state: null,
  },
};

export const useTasksTable = (tasks: TaskWithStates[], startWeekDate: Date) => {
  const { deleteTask, isTaskDeleting } = useDeleteTask(tasks);

  const columns = useMemo(
    () =>
      getTasksColumns(startWeekDate, tasks.length, deleteTask, isTaskDeleting),
    [startWeekDate, tasks.length, deleteTask, isTaskDeleting],
  );

  const data = useMemo(
    () =>
      tasks.map((task) => {
        const dayStatusClone = structuredClone(dayStatus);

        for (let i = 0; i < 7; i++) {
          const currentDate = new Date(startWeekDate);
          currentDate.setDate(startWeekDate.getDate() + i);
          const day = daysMap[currentDate.getDay()];
          dayStatusClone[day].date = currentDate;
        }

        task.states.forEach((state) => {
          const day = daysMap[state.date.getDay()];
          if (dayStatusClone[day].date?.getTime() === state.date.getTime()) {
            dayStatusClone[day].state = state;
          }
        });

        return {
          ...dayStatusClone,
          taskList: task,
          taskId: task.id,
        };
      }),
    [tasks, startWeekDate],
  );

  const table = useReactTable({
    columns,
    data,
    // Rows are keyed by task, not by index, so a reordered row keeps its own
    // cells and day marks instead of reusing another task's
    getRowId: (row) => row.taskId,
    getCoreRowModel: getCoreRowModel(),
  });

  return { columns, table, isTaskDeleting };
};
