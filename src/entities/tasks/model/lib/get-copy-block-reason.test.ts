import assert from 'node:assert/strict';
import test from 'node:test';

import { getCopyBlockReason } from './get-copy-block-reason.ts';

/**
 * Builds the given number of differently named tasks
 *
 * @param count - Number of tasks
 * @returns Task fixtures
 */
const createTasks = (count: number) =>
  Array.from({ length: count }, (_, index) => ({ title: `Task ${index}` }));

test('allows a copy into a week with room', () => {
  assert.equal(getCopyBlockReason(createTasks(9), 'Read', 10), null);
});

test('blocks a copy into a full week', () => {
  assert.equal(getCopyBlockReason(createTasks(10), 'Read', 10), 'limit');
  assert.equal(getCopyBlockReason(createTasks(12), 'Read', 10), 'limit');
});

test('blocks a second copy of the same task', () => {
  assert.equal(
    getCopyBlockReason([{ title: 'Read' }], 'Read', 10),
    'duplicate',
  );
});

test('ignores case and outer spaces when comparing titles', () => {
  assert.equal(
    getCopyBlockReason([{ title: ' read ' }], 'Read', 10),
    'duplicate',
  );
});

test('reports the duplicate first when the week is also full', () => {
  assert.equal(getCopyBlockReason(createTasks(10), 'Task 3', 10), 'duplicate');
});
