export interface TaskOrderChange {
  id: string;
  order: number;
}

interface ReorderResult<T> {
  tasks: T[];
  changes: TaskOrderChange[];
}

/**
 * Moves one task to the position of another and renumbers the week by position
 *
 * @param tasks - Tasks of one week in their current display order
 * @param activeId - Task being moved
 * @param overId - Task whose position the moved task takes
 * @returns The reordered tasks with orders from zero and the orders that changed
 */
export const reorderTasks = <T extends { id: string; order: number }>(
  tasks: ReadonlyArray<T>,
  activeId: string,
  overId: string,
): ReorderResult<T> => {
  const fromIndex = tasks.findIndex((task) => task.id === activeId);
  const toIndex = tasks.findIndex((task) => task.id === overId);

  if (fromIndex === -1 || toIndex === -1 || fromIndex === toIndex) {
    return { tasks: [...tasks], changes: [] };
  }

  const withoutMoved = tasks.filter((_, index) => index !== fromIndex);
  const moved = [
    ...withoutMoved.slice(0, toIndex),
    tasks[fromIndex],
    ...withoutMoved.slice(toIndex),
  ];

  const reordered = moved.map((task, order) => ({ ...task, order }));
  const changes = reordered
    .filter((task, index) => task.order !== moved[index].order)
    .map(({ id, order }) => ({ id, order }));

  return { tasks: reordered, changes };
};
