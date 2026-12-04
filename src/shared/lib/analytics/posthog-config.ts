import { cleanEventUrls } from './clean-event-urls.ts';

/** Attributes whose values are human-readable text, such as a task title in an aria-label */
const TEXT_ATTRIBUTES = new Set([
  'aria-label',
  'aria-description',
  'aria-roledescription',
  'aria-valuetext',
  'alt',
  'title',
  'placeholder',
  'value',
]);

const MASKED_VALUE = '***';

/**
 * PostHog's own starting events endpoint. Its remote config later switches to
 * /i/v0/e/, which common tracker blocklists drop
 */
const EVENTS_ENDPOINT = '/e/';

/**
 * Hides attribute values that can hold user text in session recordings
 *
 * @param name - Attribute name
 * @param value - Attribute value
 * @returns A mask for text attributes, the original value for the rest
 */
export const maskTextAttribute = (name: string, value: string): string =>
  TEXT_ATTRIBUTES.has(name.toLowerCase()) ? MASKED_VALUE : value;

/**
 * Keeps PostHog sending events to /e/ after its remote config names another
 * endpoint. The setter ignores the switch instead of throwing, so the rest
 * of the remote config, recordings and surveys included, still applies
 *
 * @param instance - The loaded PostHog instance
 */
export const pinEventsEndpoint = (instance: object): void => {
  Object.defineProperty(instance, 'analyticsDefaultEndpoint', {
    configurable: true,
    enumerable: true,
    get: () => EVENTS_ENDPOINT,
    set: () => undefined,
  });
};

/**
 * Builds the PostHog settings: EU proxy, nothing stored in the browser, no
 * click autocapture or heatmaps, recordings with all text hidden, addresses cleaned of
 * everything but the path and utm parameters, and events kept on /e/
 *
 * @param anonymousId - Anonymous id carried through the sign-in redirect
 * @returns Options for posthog.init
 */
export const buildPostHogConfig = (
  anonymousId: string | null,
): Record<string, unknown> => ({
  api_host: '/ingest',
  ui_host: 'https://eu.posthog.com',
  persistence: 'memory',
  person_profiles: 'identified_only',
  capture_pageview: 'history_change',
  autocapture: false,
  rageclick: false,
  capture_dead_clicks: false,
  // Heatmaps also load the dead clicks script; this wins over the project setting
  capture_heatmaps: false,
  mask_all_text: true,
  mask_all_element_attributes: true,
  enable_recording_console_log: false,
  capture_performance: false,
  session_recording: {
    maskAllInputs: true,
    maskTextSelector: '*',
    maskAttributeFn: maskTextAttribute,
  },
  before_send: cleanEventUrls,
  loaded: pinEventsEndpoint,
  ...(anonymousId ? { bootstrap: { distinctID: anonymousId } } : {}),
});
