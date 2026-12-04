import assert from 'node:assert/strict';
import test from 'node:test';

import { reorderTasks } from './reorder-tasks.ts';

/**
 * Builds task fixtures with the given ids and orders
 *
 * @param orders - Order for each fixture, keyed by task id
 * @returns Task fixtures in the given sequence
 */
const createTasks = (orders: Record<string, number>) =>
  Object.entries(orders).map(([id, order]) => ({ id, order }));

/**
 * Lists task ids in their current sequence
 *
 * @param tasks - Tasks to read
 * @returns Ids in the same sequence
 */
const getIds = (tasks: ReadonlyArray<{ id: string }>) =>
  tasks.map((task) => task.id);

/**
 * Lists task orders in their current sequence
 *
 * @param tasks - Tasks to read
 * @returns Orders in the same sequence
 */
const getOrders = (tasks: ReadonlyArray<{ order: number }>) =>
  tasks.map((task) => task.order);

test('moves a task down and renumbers by position', () => {
  const result = reorderTasks(
    createTasks({ a: 0, b: 1, c: 2, d: 3 }),
    'a',
    'c',
  );

  assert.deepEqual(getIds(result.tasks), ['b', 'c', 'a', 'd']);
  assert.deepEqual(getOrders(result.tasks), [0, 1, 2, 3]);
  assert.deepEqual(result.changes, [
    { id: 'b', order: 0 },
    { id: 'c', order: 1 },
    { id: 'a', order: 2 },
  ]);
});

test('moves a task up', () => {
  const result = reorderTasks(
    createTasks({ a: 0, b: 1, c: 2, d: 3 }),
    'd',
    'b',
  );

  assert.deepEqual(getIds(result.tasks), ['a', 'd', 'b', 'c']);
  assert.deepEqual(result.changes, [
    { id: 'd', order: 1 },
    { id: 'b', order: 2 },
    { id: 'c', order: 3 },
  ]);
});

test('returns no changes when dropped on itself', () => {
  const result = reorderTasks(createTasks({ a: 0, b: 1, c: 2 }), 'b', 'b');

  assert.deepEqual(getIds(result.tasks), ['a', 'b', 'c']);
  assert.deepEqual(result.changes, []);
});

test('returns no changes for an unknown id', () => {
  const tasks = createTasks({ a: 0, b: 1, c: 2 });

  for (const [activeId, overId] of [
    ['x', 'b'],
    ['b', 'x'],
  ]) {
    const result = reorderTasks(tasks, activeId, overId);

    assert.deepEqual(getIds(result.tasks), ['a', 'b', 'c']);
    assert.deepEqual(result.changes, []);
  }
});

test('normalizes gaps and duplicates', () => {
  const result = reorderTasks(
    createTasks({ a: 0, b: 3, c: 3, d: 7 }),
    'a',
    'b',
  );

  assert.deepEqual(getIds(result.tasks), ['b', 'a', 'c', 'd']);
  assert.deepEqual(getOrders(result.tasks), [0, 1, 2, 3]);
  assert.deepEqual(result.changes, [
    { id: 'b', order: 0 },
    { id: 'a', order: 1 },
    { id: 'c', order: 2 },
    { id: 'd', order: 3 },
  ]);
});

test('keeps extra task fields', () => {
  const tasks = [
    { id: 'a', order: 0, title: 'Read' },
    { id: 'b', order: 1, title: 'Run' },
  ];

  const result = reorderTasks(tasks, 'b', 'a');

  assert.deepEqual(result.tasks, [
    { id: 'b', order: 0, title: 'Run' },
    { id: 'a', order: 1, title: 'Read' },
  ]);
});

test('does not mutate the input', () => {
  const tasks = createTasks({ a: 0, b: 1, c: 2 });
  const snapshot = structuredClone(tasks);

  reorderTasks(tasks, 'a', 'c');

  assert.deepEqual(tasks, snapshot);
});
