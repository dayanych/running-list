export type CopyBlockReason = 'duplicate' | 'limit';

/**
 * Normalizes a title for comparison
 *
 * @param title - Task title as the user typed it
 * @returns Title without outer spaces and letter case
 */
const normalizeTitle = (title: string) => title.trim().toLowerCase();

/**
 * Decides whether a task may be copied into another week
 *
 * @param targetTasks - Tasks the target week already holds
 * @param title - Title of the copied task
 * @param maxTasks - Maximum number of tasks in a week
 * @returns Why the copy is not allowed, or null when it is
 */
export const getCopyBlockReason = (
  targetTasks: ReadonlyArray<{ title: string }>,
  title: string,
  maxTasks: number,
): CopyBlockReason | null => {
  const copiedTitle = normalizeTitle(title);

  if (targetTasks.some((task) => normalizeTitle(task.title) === copiedTitle)) {
    return 'duplicate';
  }

  return targetTasks.length >= maxTasks ? 'limit' : null;
};
