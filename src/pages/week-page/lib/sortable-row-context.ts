import type {
  DraggableAttributes,
  DraggableSyntheticListeners,
} from '@dnd-kit/core';
import { createContext, useContext } from 'react';

export interface SortableRowValue {
  attributes: DraggableAttributes;
  listeners: DraggableSyntheticListeners;
  setActivatorNodeRef: (element: HTMLElement | null) => void;
  isDragging: boolean;
  isSortingDisabled: boolean;
}

export const SortableRowContext = createContext<SortableRowValue | null>(null);

/**
 * Reads the drag handle props of the task row that renders the current cell
 *
 * @returns Drag handle props, or null outside a sortable row
 */
export const useSortableRow = (): SortableRowValue | null =>
  useContext(SortableRowContext);
