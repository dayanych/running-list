import type { AuthChangeEvent, Session, User } from '@supabase/supabase-js';

export type AuthChange =
  | { type: 'login'; user: User }
  | { type: 'logout' }
  | { type: 'none' };

/**
 * Decides what a Supabase auth event means for the app
 *
 * @param currentUserId - User the app has already signed in, if any
 * @param event - Auth event from Supabase
 * @param session - Session that came with the event
 * @returns Whether to sign a user in, sign out, or do nothing
 */
export const resolveAuthChange = (
  currentUserId: string | null,
  event: AuthChangeEvent,
  session: Session | null,
): AuthChange => {
  // A refreshed token belongs to the same user, so there is nothing to reload
  if (event === 'TOKEN_REFRESHED') return { type: 'none' };
  if (!session) return { type: 'logout' };

  // Supabase repeats SIGNED_IN whenever it re-checks the session, for example
  // when the tab becomes visible again; only a new user needs a fresh load
  if (session.user.id === currentUserId) return { type: 'none' };

  return { type: 'login', user: session.user };
};
