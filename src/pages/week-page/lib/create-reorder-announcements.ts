import type {
  Announcements,
  ScreenReaderInstructions,
  UniqueIdentifier,
} from '@dnd-kit/core';

interface AnnouncedTask {
  id: string;
  title: string;
}

export const REORDER_SCREEN_READER_INSTRUCTIONS: ScreenReaderInstructions = {
  draggable:
    'To pick up a task, press Space. Use the arrow keys to move it, Space to drop it or Escape to cancel',
};

/**
 * Builds screen reader messages that name tasks by title and position
 * instead of by internal id
 *
 * @param tasks - Tasks of the week in their current display order
 * @returns Announcements for each stage of a drag
 */
export const createReorderAnnouncements = (
  tasks: ReadonlyArray<AnnouncedTask>,
): Announcements => {
  const total = tasks.length;
  const findIndex = (id: UniqueIdentifier) =>
    tasks.findIndex((task) => task.id === String(id));
  const getTitle = (id: UniqueIdentifier) => tasks[findIndex(id)]?.title;

  return {
    onDragStart: ({ active }) => {
      const title = getTitle(active.id);
      if (!title) return undefined;

      return `Picked up ${title}. Position ${findIndex(active.id) + 1} of ${total}`;
    },
    onDragOver: ({ active, over }) => {
      const title = getTitle(active.id);
      if (!title || !over || findIndex(over.id) === -1) return undefined;

      return `${title} moved to position ${findIndex(over.id) + 1} of ${total}`;
    },
    onDragEnd: ({ active, over }) => {
      const title = getTitle(active.id);
      if (!title) return undefined;

      const targetIndex = over ? findIndex(over.id) : -1;
      const position =
        (targetIndex === -1 ? findIndex(active.id) : targetIndex) + 1;

      return `${title} dropped at position ${position} of ${total}`;
    },
    onDragCancel: ({ active }) => {
      const title = getTitle(active.id);
      if (!title) return undefined;

      return `Moving ${title} was cancelled. It stays at position ${findIndex(active.id) + 1} of ${total}`;
    },
  };
};
