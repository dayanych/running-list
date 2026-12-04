import assert from 'node:assert/strict';
import test from 'node:test';

import type { Modifier } from '@dnd-kit/core';

import { restrictToVerticalBounds } from './restrict-to-vertical-bounds.ts';

type ModifierArgs = Parameters<Modifier>[0];

const draggingNodeRect = {
  top: 100,
  bottom: 140,
  left: 0,
  right: 600,
  width: 600,
  height: 40,
};

const containerNodeRect = {
  top: 80,
  bottom: 300,
  left: 0,
  right: 600,
  width: 600,
  height: 220,
};

/**
 * Runs the modifier with a transform and optional rects
 *
 * @param transform - Movement of the pointer since the drag started
 * @param withRects - Whether the dragged row and its container are measured
 * @returns The transform the modifier allows
 */
const run = (transform: { x: number; y: number }, withRects = true) =>
  restrictToVerticalBounds({
    transform: { ...transform, scaleX: 1, scaleY: 1 },
    draggingNodeRect: withRects ? draggingNodeRect : null,
    containerNodeRect: withRects ? containerNodeRect : null,
  } as ModifierArgs);

test('zeroes horizontal movement', () => {
  assert.deepEqual(run({ x: 30, y: 10 }), {
    x: 0,
    y: 10,
    scaleX: 1,
    scaleY: 1,
  });
});

test('clamps above the container', () => {
  assert.equal(run({ x: 0, y: -50 }).y, -20);
});

test('clamps below the container', () => {
  assert.equal(run({ x: 0, y: 500 }).y, 160);
});

test('keeps vertical movement inside the container', () => {
  assert.equal(run({ x: 0, y: 30 }).y, 30);
});

test('keeps vertical movement without rects', () => {
  assert.deepEqual(run({ x: 12, y: -400 }, false), {
    x: 0,
    y: -400,
    scaleX: 1,
    scaleY: 1,
  });
});
