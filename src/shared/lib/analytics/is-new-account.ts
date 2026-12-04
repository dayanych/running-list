const DEFAULT_TOLERANCE_MS = 60_000;

/**
 * Tells whether a sign-in is the one that created the account
 *
 * @param createdAt - Account creation time
 * @param lastSignInAt - Time of the latest sign-in
 * @param toleranceMs - Largest gap between the two that still counts as new
 * @returns Whether both times are valid and within the tolerance
 */
export const isNewAccount = (
  createdAt: string,
  lastSignInAt: string | undefined,
  toleranceMs: number = DEFAULT_TOLERANCE_MS,
): boolean => {
  if (lastSignInAt === undefined) return false;

  const created = Date.parse(createdAt);
  const lastSignIn = Date.parse(lastSignInAt);

  if (Number.isNaN(created) || Number.isNaN(lastSignIn)) return false;

  return Math.abs(lastSignIn - created) <= toleranceMs;
};
