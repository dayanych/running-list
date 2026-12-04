import assert from 'node:assert/strict';
import test from 'node:test';

import {
  buildAuthRedirectUrl,
  readAuthHandoff,
  readUtmSource,
  resolveAuthRedirectUrl,
  stripAuthHandoff,
} from './auth-handoff.ts';

const ORIGIN = 'https://runninglist.app';
const handoff = { anonymousId: 'abc-1', source: 'reddit' };
const built = buildAuthRedirectUrl(ORIGIN, handoff);

test('builds a redirect with id and source', () => {
  assert.equal(
    built,
    'https://runninglist.app/?rl_auth=1&rl_aid=abc-1&rl_src=reddit',
  );
});

test('builds a redirect without optional values', () => {
  assert.equal(
    buildAuthRedirectUrl(ORIGIN, { anonymousId: null, source: null }),
    'https://runninglist.app/?rl_auth=1',
  );
});

test('reads its own redirect back', () => {
  assert.deepEqual(readAuthHandoff(new URL(built).search), handoff);
});

test('returns null without the marker', () => {
  assert.equal(readAuthHandoff('?utm_source=reddit'), null);
});

test('drops invalid values', () => {
  assert.deepEqual(
    readAuthHandoff('?rl_auth=1&rl_aid=a%20b&rl_src=me%40mail.com'),
    { anonymousId: null, source: null },
  );
});

test('keeps other parameters and the hash', () => {
  assert.equal(
    stripAuthHandoff(
      'https://runninglist.app/?rl_auth=1&code=xyz&rl_aid=a&rl_src=b#top',
    ),
    'https://runninglist.app/?code=xyz#top',
  );
});

test('stripped URL has no handoff', () => {
  assert.equal(readAuthHandoff(new URL(stripAuthHandoff(built)).search), null);
});

test('reads a valid utm source', () => {
  assert.equal(readUtmSource('?utm_source=show-hn'), 'show-hn');
});

test('rejects a long or unsafe utm source', () => {
  assert.equal(readUtmSource(`?utm_source=${'x'.repeat(65)}`), null);
  assert.equal(readUtmSource('?utm_source=a%20b'), null);
  assert.equal(readUtmSource('?utm_source=me%40mail.com'), null);
  assert.equal(readUtmSource('?ref=reddit'), null);
});

test('keeps the bare origin without a handoff', () => {
  assert.equal(
    resolveAuthRedirectUrl('http://localhost:5173', null),
    'http://localhost:5173',
  );
});

test('attaches the handoff when there is one', () => {
  assert.equal(resolveAuthRedirectUrl(ORIGIN, handoff), built);
});
