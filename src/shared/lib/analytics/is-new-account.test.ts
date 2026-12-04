import assert from 'node:assert/strict';
import test from 'node:test';

import { isNewAccount } from './is-new-account.ts';

test('same timestamps are new', () => {
  assert.equal(
    isNewAccount('2026-11-25T10:00:00Z', '2026-11-25T10:00:00Z'),
    true,
  );
});

test('seconds apart are new', () => {
  assert.equal(
    isNewAccount('2026-11-25T10:00:00Z', '2026-11-25T10:00:05Z'),
    true,
  );
});

test('days apart are not new', () => {
  assert.equal(
    isNewAccount('2026-11-20T10:00:00Z', '2026-11-25T10:00:00Z'),
    false,
  );
});

test('missing last sign-in is not new', () => {
  assert.equal(isNewAccount('2026-11-25T10:00:00Z', undefined), false);
});

test('invalid dates are not new', () => {
  assert.equal(isNewAccount('nope', '2026-11-25T10:00:00Z'), false);
});
