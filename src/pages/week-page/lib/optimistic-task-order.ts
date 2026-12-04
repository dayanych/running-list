import type { QueryClient, QueryKey } from '@tanstack/react-query';

export interface OptimisticOrderSnapshot<T> {
  previous: T[] | undefined;
  optimistic: T[] | undefined;
}

/**
 * Puts a reordered task list into the cache right away
 *
 * @param queryClient - Client that holds the week's tasks
 * @param queryKey - Key of the week's tasks
 * @param tasks - Tasks in the order they were dropped
 * @returns The cache before and after the change, for a later rollback
 */
export const applyOptimisticOrder = <T>(
  queryClient: QueryClient,
  queryKey: QueryKey,
  tasks: T[],
): OptimisticOrderSnapshot<T> => {
  const previous = queryClient.getQueryData<T[]>(queryKey);
  // Structural sharing stores a new array rather than `tasks` itself, so the
  // rollback check compares against what the cache actually holds
  const optimistic = queryClient.setQueryData<T[]>(queryKey, tasks);

  return { previous, optimistic };
};

/**
 * Puts the order from before a drop back into the cache, unless something
 * else has replaced the cache since then
 *
 * @param queryClient - Client that holds the week's tasks
 * @param queryKey - Key of the week's tasks
 * @param snapshot - Cache before and after the drop
 * @returns Whether the previous order was restored
 */
export const rollbackOptimisticOrder = <T>(
  queryClient: QueryClient,
  queryKey: QueryKey,
  { previous, optimistic }: OptimisticOrderSnapshot<T>,
): boolean => {
  if (queryClient.getQueryData(queryKey) !== optimistic) return false;

  queryClient.setQueryData(queryKey, previous);

  return true;
};
