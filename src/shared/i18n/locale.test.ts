import assert from 'node:assert/strict';
import test from 'node:test';

import { isAppLocale, resolveInitialLocale } from './locale.ts';

test('saved locale wins over the browser language', () => {
  assert.equal(
    resolveInitialLocale({ saved: 'ru', browserLanguages: ['en-US'] }),
    'ru',
  );
  assert.equal(
    resolveInitialLocale({ saved: 'en', browserLanguages: ['ru-RU'] }),
    'en',
  );
});

test('unknown saved value falls back to the browser language', () => {
  assert.equal(
    resolveInitialLocale({ saved: 'de', browserLanguages: ['ru-RU'] }),
    'ru',
  );
});

test('first browser language decides', () => {
  assert.equal(
    resolveInitialLocale({ saved: null, browserLanguages: ['ru-RU', 'en'] }),
    'ru',
  );
  assert.equal(
    resolveInitialLocale({ saved: null, browserLanguages: ['RU'] }),
    'ru',
  );
  assert.equal(
    resolveInitialLocale({ saved: null, browserLanguages: ['en-GB', 'ru'] }),
    'en',
  );
});

test('other languages and an empty list give English', () => {
  for (const language of ['uk', 'be', 'kk', 'de']) {
    assert.equal(
      resolveInitialLocale({ saved: null, browserLanguages: [language] }),
      'en',
    );
  }
  assert.equal(
    resolveInitialLocale({ saved: null, browserLanguages: [] }),
    'en',
  );
});

test('recognises only supported locales', () => {
  assert.equal(isAppLocale('en'), true);
  assert.equal(isAppLocale('ru'), true);
  assert.equal(isAppLocale('ru-RU'), false);
  assert.equal(isAppLocale(null), false);
});
