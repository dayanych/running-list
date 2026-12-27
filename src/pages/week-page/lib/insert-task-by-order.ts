/**
 * Puts a restored task back into cached week data at its saved position
 *
 * @param tasks - Cached tasks for the week in their display order
 * @param restoredTask - Task to put back
 * @returns Updated task data, or undefined when the cache is empty
 */
export const insertTaskByOrder = <T extends { id: string; order: number }>(
  tasks: ReadonlyArray<T> | undefined,
  restoredTask: T,
): T[] | undefined => {
  if (!tasks) return undefined;

  const otherTasks = tasks.filter(({ id }) => id !== restoredTask.id);
  const nextIndex = otherTasks.findIndex(
    ({ order }) => order > restoredTask.order,
  );
  const index = nextIndex === -1 ? otherTasks.length : nextIndex;

  return [
    ...otherTasks.slice(0, index),
    restoredTask,
    ...otherTasks.slice(index),
  ];
};
