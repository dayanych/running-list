import assert from 'node:assert/strict';
import test from 'node:test';

import { insertTaskByOrder } from './insert-task-by-order.ts';

/**
 * Lists task ids in their current sequence
 *
 * @param tasks - Tasks to read
 * @returns Ids in the same sequence
 */
const getIds = (tasks: ReadonlyArray<{ id: string }> | undefined) =>
  tasks?.map(({ id }) => id);

test('puts a task back between its neighbours', () => {
  const tasks = [
    { id: 'a', order: 0 },
    { id: 'c', order: 2 },
  ];

  assert.deepEqual(getIds(insertTaskByOrder(tasks, { id: 'b', order: 1 })), [
    'a',
    'b',
    'c',
  ]);
});

test('puts a task back at either end', () => {
  const tasks = [{ id: 'b', order: 1 }];

  assert.deepEqual(getIds(insertTaskByOrder(tasks, { id: 'a', order: 0 })), [
    'a',
    'b',
  ]);
  assert.deepEqual(getIds(insertTaskByOrder(tasks, { id: 'c', order: 2 })), [
    'b',
    'c',
  ]);
});

test('does not add a task twice', () => {
  const tasks = [
    { id: 'a', order: 0 },
    { id: 'b', order: 1 },
  ];

  assert.deepEqual(getIds(insertTaskByOrder(tasks, { id: 'b', order: 1 })), [
    'a',
    'b',
  ]);
});

test('preserves an empty cache and does not mutate the input', () => {
  const tasks = [{ id: 'a', order: 0 }];

  assert.equal(insertTaskByOrder(undefined, tasks[0]), undefined);
  insertTaskByOrder(tasks, { id: 'b', order: 1 });
  assert.deepEqual(getIds(tasks), ['a']);
});
