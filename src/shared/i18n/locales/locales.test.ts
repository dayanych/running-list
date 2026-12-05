import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

import i18next from 'i18next';

type Messages = { [key: string]: string | Messages };

const PLURAL_SUFFIX = /_(zero|one|two|few|many|other)$/;
const FINAL_PERIOD = /(^|[^.])\.$/;

/**
 * Reads a locale file next to this test
 *
 * @param name - File name without the extension
 * @returns Parsed messages
 */
const readMessages = (name: string): Messages =>
  JSON.parse(readFileSync(new URL(`./${name}.json`, import.meta.url), 'utf8'));

/**
 * Lists every message of a locale with its dotted key
 *
 * @param messages - Nested messages
 * @param prefix - Key of the parent group
 * @returns Pairs of dotted key and text
 */
const flatten = (messages: Messages, prefix = ''): [string, string][] =>
  Object.entries(messages).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key;

    return typeof value === 'string' ? [[path, value]] : flatten(value, path);
  });

const en = readMessages('en');
const ru = readMessages('ru');
const enEntries = flatten(en);
const ruEntries = flatten(ru);

/**
 * Collects message keys without their plural suffixes
 *
 * @param entries - Dotted keys with their texts
 * @returns Sorted unique base keys
 */
const baseKeys = (entries: [string, string][]) =>
  [...new Set(entries.map(([key]) => key.replace(PLURAL_SUFFIX, '')))].sort();

test('ru has every key of en and no extra keys', () => {
  assert.deepEqual(baseKeys(ruEntries), baseKeys(enEntries));
});

test('ru plural keys have one, few, many and other forms', () => {
  const ruKeys = new Set(ruEntries.map(([key]) => key));
  const pluralBases = enEntries
    .map(([key]) => key)
    .filter((key) => key.endsWith('_one'))
    .map((key) => key.replace(PLURAL_SUFFIX, ''));

  for (const base of pluralBases) {
    for (const form of ['one', 'few', 'many', 'other']) {
      assert.ok(ruKeys.has(`${base}_${form}`), `missing ${base}_${form}`);
    }
  }
});

test('no text ends with a single period', () => {
  const withPeriod = [...enEntries, ...ruEntries]
    .filter(([, text]) => FINAL_PERIOD.test(text))
    .map(([key]) => key);

  assert.deepEqual(withPeriod, []);
});

test('russian task count uses the right plural form', async () => {
  const i18n = i18next.createInstance();
  await i18n.init({ lng: 'ru', resources: { ru: { translation: ru } } });

  const expected: [number, string][] = [
    [0, '0 задач'],
    [1, '1 задача'],
    [2, '2 задачи'],
    [5, '5 задач'],
    [11, '11 задач'],
    [21, '21 задача'],
    [22, '22 задачи'],
  ];

  for (const [count, text] of expected) {
    assert.equal(i18n.t('week.taskCount', { count }), text);
  }
});
