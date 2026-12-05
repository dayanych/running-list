const EMPTY_STATE_MESSAGE_KEYS = [
  'week.empty.firstLine',
  'week.empty.firstTask',
  'week.empty.oneClearTask',
  'week.empty.createToBegin',
  'week.empty.oneTask',
  'week.empty.setFirst',
  'week.empty.mattersMost',
  'week.empty.chooseOne',
] as const;

export type EmptyStateMessageKey = (typeof EMPTY_STATE_MESSAGE_KEYS)[number];

/**
 * Picks one of the empty week hints at random
 *
 * @returns Translation key of the hint
 */
export const getEmptyStateMessageKey = (): EmptyStateMessageKey =>
  EMPTY_STATE_MESSAGE_KEYS[
    Math.floor(Math.random() * EMPTY_STATE_MESSAGE_KEYS.length)
  ];
