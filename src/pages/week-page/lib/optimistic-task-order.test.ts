import assert from 'node:assert/strict';
import test from 'node:test';

import { QueryClient } from '@tanstack/react-query';

import {
  applyOptimisticOrder,
  rollbackOptimisticOrder,
} from './optimistic-task-order.ts';

const queryKey = ['getTasks', 'user-1', 2026, 49];
const savedOrder = [
  { id: 'a', order: 0 },
  { id: 'b', order: 1 },
];
const droppedOrder = [
  { id: 'b', order: 0 },
  { id: 'a', order: 1 },
];

test('shows the dropped order in the cache at once', () => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(queryKey, savedOrder);

  applyOptimisticOrder(queryClient, queryKey, droppedOrder);

  assert.deepEqual(queryClient.getQueryData(queryKey), droppedOrder);
});

test('restores the saved order after a failed save', () => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(queryKey, savedOrder);
  const snapshot = applyOptimisticOrder(queryClient, queryKey, droppedOrder);

  const isRolledBack = rollbackOptimisticOrder(queryClient, queryKey, snapshot);

  assert.equal(isRolledBack, true);
  assert.deepEqual(queryClient.getQueryData(queryKey), savedOrder);
});

test('keeps a cache that changed after the drop', () => {
  const queryClient = new QueryClient();
  queryClient.setQueryData(queryKey, savedOrder);
  const snapshot = applyOptimisticOrder(queryClient, queryKey, droppedOrder);
  const laterOrder = [...droppedOrder, { id: 'c', order: 2 }];
  queryClient.setQueryData(queryKey, laterOrder);

  const isRolledBack = rollbackOptimisticOrder(queryClient, queryKey, snapshot);

  assert.equal(isRolledBack, false);
  assert.deepEqual(queryClient.getQueryData(queryKey), laterOrder);
});
