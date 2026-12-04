import assert from 'node:assert/strict';
import test from 'node:test';

import { cleanEventUrls, cleanUrl } from './clean-event-urls.ts';

test('drops query parameters and the fragment from an address', () => {
  assert.equal(
    cleanUrl('http://localhost:5173/?code=591363d2&state=x#access_token=t'),
    'http://localhost:5173/',
  );
});

test('keeps the path and the utm parameters', () => {
  assert.equal(
    cleanUrl(
      'https://runninglist.app/2026/49?utm_source=reddit&code=1&utm_campaign=launch',
    ),
    'https://runninglist.app/2026/49?utm_source=reddit&utm_campaign=launch',
  );
});

test('leaves values that are not web addresses as they are', () => {
  assert.equal(cleanUrl('$direct'), '$direct');
  assert.equal(cleanUrl('Chrome'), 'Chrome');
  assert.equal(cleanUrl('mailto:a@b.c?subject=x'), 'mailto:a@b.c?subject=x');
});

test('cleans addresses in event and person properties', () => {
  const cleaned = cleanEventUrls({
    event: '$identify',
    properties: {
      $current_url: 'http://localhost:5173/?code=1',
      $session_entry_url: 'http://localhost:5173/settings?email=a%40b.c',
      $browser: 'Chrome',
      $set_once: { $initial_current_url: 'http://localhost:5173/?code=1' },
    },
    $set: { $current_url: 'http://localhost:5173/2026/49?code=2' },
  });

  assert.deepEqual(cleaned, {
    event: '$identify',
    properties: {
      $current_url: 'http://localhost:5173/',
      $session_entry_url: 'http://localhost:5173/settings',
      $browser: 'Chrome',
      $set_once: { $initial_current_url: 'http://localhost:5173/' },
    },
    $set: { $current_url: 'http://localhost:5173/2026/49' },
  });
});

test('merges heatmap points under the cleaned address', () => {
  const cleaned = cleanEventUrls({
    event: '$$heatmap',
    properties: {
      $heatmap_data: {
        'http://localhost:5173/?code=1': [{ x: 1 }],
        'http://localhost:5173/?code=2': [{ x: 2 }],
      },
    },
  });

  assert.deepEqual(cleaned?.properties?.$heatmap_data, {
    'http://localhost:5173/': [{ x: 1 }, { x: 2 }],
  });
});

test('cleans the page address in recording meta events', () => {
  const fullSnapshot = { type: 2, data: { node: {} } };
  const cleaned = cleanEventUrls({
    event: '$snapshot',
    properties: {
      $snapshot_data: [
        { type: 4, data: { href: 'http://localhost:5173/?code=1', width: 1 } },
        fullSnapshot,
      ],
    },
  });

  const snapshots = cleaned?.properties?.$snapshot_data as unknown[];
  assert.deepEqual(snapshots[0], {
    type: 4,
    data: { href: 'http://localhost:5173/', width: 1 },
  });
  assert.equal(snapshots[1], fullSnapshot);
});

test('keeps a dropped event dropped', () => {
  assert.equal(cleanEventUrls(null), null);
});

test('leaves the original event unchanged', () => {
  const event = {
    event: '$pageview',
    properties: { $current_url: 'http://localhost:5173/?code=1' },
  };

  cleanEventUrls(event);

  assert.equal(event.properties.$current_url, 'http://localhost:5173/?code=1');
});
