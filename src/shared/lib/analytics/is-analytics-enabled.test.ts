import assert from 'node:assert/strict';
import test from 'node:test';

import { isAnalyticsEnabled } from './is-analytics-enabled.ts';

const production = {
  hostname: 'runninglist.app',
  appUrl: 'https://runninglist.app',
  key: 'phc_x',
};

test('enabled on the production host', () => {
  assert.equal(isAnalyticsEnabled(production), true);
});

test('disabled on localhost and previews', () => {
  assert.equal(
    isAnalyticsEnabled({ ...production, hostname: 'localhost' }),
    false,
  );
  assert.equal(
    isAnalyticsEnabled({
      ...production,
      hostname: 'running-list-git-main.vercel.app',
    }),
    false,
  );
});

test('disabled without a key', () => {
  assert.equal(isAnalyticsEnabled({ ...production, key: '' }), false);
});

test('disabled with an invalid app URL', () => {
  assert.equal(isAnalyticsEnabled({ ...production, appUrl: '' }), false);
});
