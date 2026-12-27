/* eslint-disable @typescript-eslint/no-explicit-any */
import { ColumnDef } from '@tanstack/react-table';

import { State } from '@/entities/states/model/types/state.type';
import { Task } from '@/entities/tasks/model/types/task.type';
import { dateConfig } from '@/shared/config/date.config';

import { DayNameCell } from '../ui/day-name-cell';
import { StateCell } from '../ui/state-cell';
import { TaskCell } from '../ui/task-cell';
import { TaskCountLabel } from '../ui/task-count-label';

const returnStateCell = (
  value: { date: Date; state: State },
  { id: taskId, title: taskTitle }: Task,
  isTaskDeleting: (taskId: string) => boolean,
) => {
  return (
    <StateCell
      key={`${taskId}-${value.date.toISOString()}`}
      state={value.state}
      date={value.date}
      taskId={taskId}
      taskTitle={taskTitle}
      isLoading={isTaskDeleting(taskId)}
    />
  );
};

export const getTasksColumns = (
  startWeekDate: Date,
  taskCount: number,
  deleteTask: (taskId: string) => void,
  isTaskDeleting: (taskId: string) => boolean,
): ColumnDef<any, any>[] => {
  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const currentDate = new Date(startWeekDate);
    currentDate.setDate(startWeekDate.getDate() + i);

    return {
      day: dateConfig.weekDays[(i + dateConfig.weekStart) % 7],
      date: currentDate,
    };
  });

  const taskColumn: ColumnDef<any, any> = {
    accessorKey: 'taskList',
    header: () => (
      <div className="flex items-center gap-4">
        {taskCount > 0 && <TaskCountLabel count={taskCount} />}
      </div>
    ),
    enableSorting: false,
    cell: ({ getValue, row }) => (
      <TaskCell
        task={getValue()}
        deleteTask={deleteTask}
        isDeletingTask={isTaskDeleting(row.original.taskId)}
      />
    ),
  };

  return [
    taskColumn,
    ...weekDays.map((day) => ({
      accessorKey: day.day,
      enableSorting: false,
      header: () => <DayNameCell day={day.day} date={day.date} />,
      cell: ({ row, getValue }: any) =>
        returnStateCell(getValue(), row.original.taskList, isTaskDeleting),
    })),
  ];
};
