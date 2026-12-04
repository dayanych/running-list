import assert from 'node:assert/strict';
import test from 'node:test';

import type { Announcements } from '@dnd-kit/core';

import { createReorderAnnouncements } from './create-reorder-announcements.ts';

type DragArgs = Parameters<Announcements['onDragOver']>[0];

const announcements = createReorderAnnouncements([
  { id: 'task-read', title: 'Read' },
  { id: 'task-run', title: 'Run' },
  { id: 'task-cook', title: 'Cook' },
]);

/**
 * Builds the drag event arguments the announcements receive
 *
 * @param activeId - Task being moved
 * @param overId - Task under the moved one, if any
 * @returns Minimal drag arguments
 */
const args = (activeId: string, overId: string | null) =>
  ({
    active: { id: activeId },
    over: overId === null ? null : { id: overId },
  }) as DragArgs;

test('announces the picked up task with its position', () => {
  assert.equal(
    announcements.onDragStart(args('task-run', null)),
    'Picked up Run. Position 2 of 3',
  );
});

test('announces the position the task moves to', () => {
  assert.equal(
    announcements.onDragOver(args('task-run', 'task-cook')),
    'Run moved to position 3 of 3',
  );
});

test('announces the position the task is dropped at', () => {
  assert.equal(
    announcements.onDragEnd(args('task-run', 'task-cook')),
    'Run dropped at position 3 of 3',
  );
});

test('keeps the position when dropped outside the list', () => {
  assert.equal(
    announcements.onDragEnd(args('task-run', null)),
    'Run dropped at position 2 of 3',
  );
});

test('announces a cancelled move', () => {
  assert.equal(
    announcements.onDragCancel(args('task-run', 'task-cook')),
    'Moving Run was cancelled. It stays at position 2 of 3',
  );
});

test('stays silent for an unknown task', () => {
  assert.equal(announcements.onDragStart(args('task-x', null)), undefined);
  assert.equal(announcements.onDragOver(args('task-run', null)), undefined);
});
