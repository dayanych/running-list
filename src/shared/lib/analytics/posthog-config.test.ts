import assert from 'node:assert/strict';
import test from 'node:test';

import { cleanEventUrls } from './clean-event-urls.ts';
import {
  buildPostHogConfig,
  maskTextAttribute,
  pinEventsEndpoint,
} from './posthog-config.ts';

const config = buildPostHogConfig(null);

test('keeps the EU proxy and memory persistence', () => {
  assert.equal(config.api_host, '/ingest');
  assert.equal(config.ui_host, 'https://eu.posthog.com');
  assert.equal(config.persistence, 'memory');
  assert.equal(config.person_profiles, 'identified_only');
});

test('turns off click autocapture', () => {
  assert.equal(config.autocapture, false);
  assert.equal(config.rageclick, false);
  assert.equal(config.capture_dead_clicks, false);
});

test('turns off heatmaps, which also load the dead clicks script', () => {
  assert.equal(config.capture_heatmaps, false);
});

test('masks element text and attributes outside recordings', () => {
  assert.equal(config.mask_all_text, true);
  assert.equal(config.mask_all_element_attributes, true);
});

test('records no console logs or network timing', () => {
  assert.equal(config.enable_recording_console_log, false);
  assert.equal(config.capture_performance, false);
});

test('masks text, inputs and text attributes in recordings', () => {
  assert.deepEqual(config.session_recording, {
    maskAllInputs: true,
    maskTextSelector: '*',
    maskAttributeFn: maskTextAttribute,
  });
});

test('hides attributes that can hold a task title', () => {
  assert.equal(maskTextAttribute('aria-label', 'Actions for Gym'), '***');
  assert.equal(maskTextAttribute('title', 'Gym'), '***');
  assert.equal(maskTextAttribute('ARIA-LABEL', 'Gym'), '***');
});

test('keeps layout attributes in recordings', () => {
  assert.equal(maskTextAttribute('class', 'flex gap-2'), 'flex gap-2');
});

test('cleans addresses before an event leaves the browser', () => {
  assert.equal(config.before_send, cleanEventUrls);
});

test('keeps events on /e/ after the remote config names another endpoint', () => {
  const instance = { analyticsDefaultEndpoint: '/e/' };

  pinEventsEndpoint(instance);
  instance.analyticsDefaultEndpoint = '/i/v0/e/';

  assert.equal(instance.analyticsDefaultEndpoint, '/e/');
});

test('pins the events endpoint once PostHog has loaded', () => {
  assert.equal(config.loaded, pinEventsEndpoint);
});

test('bootstraps the carried anonymous id', () => {
  assert.deepEqual(buildPostHogConfig('abc-1').bootstrap, {
    distinctID: 'abc-1',
  });
  assert.equal('bootstrap' in config, false);
});
