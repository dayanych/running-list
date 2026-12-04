import assert from 'node:assert/strict';
import test from 'node:test';

import type { Session } from '@supabase/supabase-js';

import { resolveAuthChange } from './resolve-auth-change.ts';

/**
 * Builds a session fixture for a user
 *
 * @param userId - Identifier of the signed-in user
 * @returns Session fixture
 */
const sessionOf = (userId: string) =>
  ({ user: { id: userId } }) as unknown as Session;

test('ignores a repeated sign-in of the current user', () => {
  assert.deepEqual(
    resolveAuthChange('user-1', 'SIGNED_IN', sessionOf('user-1')),
    { type: 'none' },
  );
});

test('logs in the user from the initial session', () => {
  const session = sessionOf('user-1');

  assert.deepEqual(resolveAuthChange(null, 'INITIAL_SESSION', session), {
    type: 'login',
    user: session.user,
  });
});

test('logs in a different user', () => {
  const session = sessionOf('user-2');

  assert.deepEqual(resolveAuthChange('user-1', 'SIGNED_IN', session), {
    type: 'login',
    user: session.user,
  });
});

test('logs out when the session ends', () => {
  assert.deepEqual(resolveAuthChange('user-1', 'SIGNED_OUT', null), {
    type: 'logout',
  });
});

test('logs out when there is no initial session', () => {
  assert.deepEqual(resolveAuthChange(null, 'INITIAL_SESSION', null), {
    type: 'logout',
  });
});

test('ignores token refreshes', () => {
  assert.deepEqual(
    resolveAuthChange('user-1', 'TOKEN_REFRESHED', sessionOf('user-1')),
    { type: 'none' },
  );
});
