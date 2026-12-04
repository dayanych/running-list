import type { User } from '@supabase/supabase-js';

import { supabase } from '@/shared/config';
import { getAuthHandoff, resolveAuthRedirectUrl } from '@/shared/lib/analytics';

import { resolveAuthChange } from './lib/resolve-auth-change';

interface ListenAuthStateChangeParams {
  onLogin: (user: User) => void;
  onLogout: () => void;
}

export class AuthService {
  static logout = async (): Promise<void> => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  };

  /** Permanently deletes the authenticated account through the server */
  static deleteAccount = async (): Promise<void> => {
    const { error } = await supabase.functions.invoke('delete-account');
    if (error) throw error;
  };

  /** Removes the deleted account session from this browser */
  static clearLocalSession = async (): Promise<void> => {
    const { error } = await supabase.auth.signOut({ scope: 'local' });
    if (error) throw error;
  };

  /**
   * Subscribes to session changes, including the initial session
   *
   * @param params - Handlers for a signed-in user and for a sign-out
   * @returns Function that removes the subscription
   */
  static listenAuthStateChange(params: ListenAuthStateChangeParams) {
    let currentUserId: string | null = null;

    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      const change = resolveAuthChange(currentUserId, event, session);

      if (change.type === 'login') {
        currentUserId = change.user.id;
        params.onLogin(change.user);
      }

      if (change.type === 'logout') {
        currentUserId = null;
        params.onLogout();
      }
    });

    return () => data.subscription.unsubscribe();
  }

  /**
   * Sends the browser to Google; the session arrives through
   * listenAuthStateChange after Supabase redirects back to the app.
   * With analytics on, the return URL carries the visit details
   */
  static signInWithGoogle = async (): Promise<void> => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: resolveAuthRedirectUrl(
          window.location.origin,
          getAuthHandoff(),
        ),
        queryParams: { prompt: 'select_account' },
      },
    });
    if (error) throw error;
  };
}
