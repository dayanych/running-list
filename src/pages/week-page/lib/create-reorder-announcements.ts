import type { Announcements, UniqueIdentifier } from '@dnd-kit/core';

interface AnnouncedTask {
  id: string;
  title: string;
}

interface ReorderMessageValues {
  title: string;
  position: number;
  total: number;
}

/** Texts read to screen reader users at each stage of a drag */
export interface ReorderMessages {
  pickedUp: (values: ReorderMessageValues) => string;
  movedTo: (values: ReorderMessageValues) => string;
  droppedAt: (values: ReorderMessageValues) => string;
  cancelled: (values: ReorderMessageValues) => string;
}

/**
 * Builds screen reader messages that name tasks by title and position
 * instead of by internal id
 *
 * @param tasks - Tasks of the week in their current display order
 * @param messages - Texts in the current interface language
 * @returns Announcements for each stage of a drag
 */
export const createReorderAnnouncements = (
  tasks: ReadonlyArray<AnnouncedTask>,
  messages: ReorderMessages,
): Announcements => {
  const total = tasks.length;
  const findIndex = (id: UniqueIdentifier) =>
    tasks.findIndex((task) => task.id === String(id));
  const getTitle = (id: UniqueIdentifier) => tasks[findIndex(id)]?.title;

  return {
    onDragStart: ({ active }) => {
      const title = getTitle(active.id);
      if (!title) return undefined;

      return messages.pickedUp({
        title,
        position: findIndex(active.id) + 1,
        total,
      });
    },
    onDragOver: ({ active, over }) => {
      const title = getTitle(active.id);
      if (!title || !over || findIndex(over.id) === -1) return undefined;

      return messages.movedTo({
        title,
        position: findIndex(over.id) + 1,
        total,
      });
    },
    onDragEnd: ({ active, over }) => {
      const title = getTitle(active.id);
      if (!title) return undefined;

      const targetIndex = over ? findIndex(over.id) : -1;
      const position =
        (targetIndex === -1 ? findIndex(active.id) : targetIndex) + 1;

      return messages.droppedAt({ title, position, total });
    },
    onDragCancel: ({ active }) => {
      const title = getTitle(active.id);
      if (!title) return undefined;

      return messages.cancelled({
        title,
        position: findIndex(active.id) + 1,
        total,
      });
    },
  };
};
