import type { Modifier } from '@dnd-kit/core';

/**
 * Keeps a dragged row on the vertical axis and inside its table body, so the
 * row cannot stretch the scroll container while it moves
 *
 * @param args - Drag state from dnd-kit
 * @returns The allowed transform of the dragged row
 */
export const restrictToVerticalBounds: Modifier = ({
  transform,
  draggingNodeRect,
  containerNodeRect,
}) => {
  if (!draggingNodeRect || !containerNodeRect) {
    return { ...transform, x: 0 };
  }

  const minY = containerNodeRect.top - draggingNodeRect.top;
  const maxY = containerNodeRect.bottom - draggingNodeRect.bottom;

  return {
    ...transform,
    x: 0,
    y: Math.min(Math.max(transform.y, minY), maxY),
  };
};
