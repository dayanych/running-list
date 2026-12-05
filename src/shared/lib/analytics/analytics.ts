import { appConfig } from '@/shared/config/app.config';

import {
  AuthHandoff,
  readAuthHandoff,
  readUtmSource,
  stripAuthHandoff,
} from './auth-handoff';
import { isAnalyticsEnabled } from './is-analytics-enabled';
import { isNewAccount } from './is-new-account';
import { buildPostHogConfig } from './posthog-config';

export type AnalyticsEventName =
  | 'sign_in_click'
  | 'signed_up'
  | 'task_created'
  | 'task_copied'
  | 'task_reordered'
  | 'day_marked';

interface AnalyticsAccount {
  id: string;
  createdAt: string;
  lastSignInAt?: string;
}

interface TrackEventOptions {
  sendInstantly?: boolean;
}

const DIRECT_SOURCE = 'direct';

let isEnabled = false;
let pendingHandoff: AuthHandoff | null = null;
let landingSource: string | null = null;
let currentLocale: string | null = null;

/**
 * Returns the PostHog instance while analytics runs on this page
 *
 * @returns The PostHog global, or null when analytics is off
 */
const getPostHog = (): PostHogGlobal | null =>
  isEnabled ? (window.posthog ?? null) : null;

/**
 * Reads the visit details from the address, cleans the address and starts
 * PostHog on the production host without storing anything in the browser
 */
export const initAnalytics = (): void => {
  const { search, hostname, href } = window.location;

  landingSource = readUtmSource(search);
  pendingHandoff = readAuthHandoff(search);

  const cleanHref = stripAuthHandoff(href);
  if (cleanHref !== href) {
    window.history.replaceState(window.history.state, '', cleanHref);
  }

  isEnabled =
    Boolean(window.posthog) &&
    isAnalyticsEnabled({
      hostname,
      appUrl: appConfig.appUrl,
      key: appConfig.posthogKey,
    });

  getPostHog()?.init(
    appConfig.posthogKey,
    buildPostHogConfig(pendingHandoff?.anonymousId ?? null),
  );
};

/**
 * Sends a product event without task text or personal data
 *
 * @param name - Event name
 * @param properties - Plain event properties
 * @param options - Whether to send the event right away, before a redirect
 */
export const trackEvent = (
  name: AnalyticsEventName,
  properties?: Record<string, string>,
  options?: TrackEventOptions,
): void => {
  getPostHog()?.capture(
    name,
    properties,
    options?.sendInstantly ? { send_instantly: true } : undefined,
  );
};

/**
 * Links this visit to the signed-in account and records a sign-up when this
 * sign-in created the account
 *
 * @param account - Supabase user id and its creation and sign-in times
 */
export const identifyAccount = ({
  id,
  createdAt,
  lastSignInAt,
}: AnalyticsAccount): void => {
  const handoff = pendingHandoff;
  pendingHandoff = null;

  const posthog = getPostHog();
  if (!posthog) return;

  if (handoff && isNewAccount(createdAt, lastSignInAt)) {
    const source = handoff.source ?? DIRECT_SOURCE;

    posthog.identify(id, undefined, { signup_source: source });
    posthog.capture('signed_up', { source });
    return;
  }

  posthog.identify(id);
};

/**
 * Attaches the interface language to every following event
 *
 * @param locale - Current interface language
 */
export const setAnalyticsLocale = (locale: string): void => {
  currentLocale = locale;
  getPostHog()?.register({ locale });
};

/** Forgets the signed-in account after a sign-out or account deletion */
export const resetAnalytics = (): void => {
  const posthog = getPostHog();
  if (!posthog) return;

  posthog.reset();
  // reset() also drops registered properties, so the language is set again
  if (currentLocale) posthog.register({ locale: currentLocale });
};

/**
 * Reads the anonymous id of the current visit
 *
 * @returns The id, or null before PostHog has loaded or when it is off
 */
export const getAnonymousId = (): string | null => {
  const id = getPostHog()?.get_distinct_id?.();

  return typeof id === 'string' && id !== '' ? id : null;
};

/**
 * Reads the channel the visit came from
 *
 * @returns The landing utm_source, or null when there is none or analytics is off
 */
export const getLandingSource = (): string | null =>
  isEnabled ? landingSource : null;

/**
 * Collects the visit details to carry through the Google sign-in redirect
 *
 * @returns Anonymous id and channel, or null when analytics is off
 */
export const getAuthHandoff = (): AuthHandoff | null =>
  isEnabled
    ? { anonymousId: getAnonymousId(), source: getLandingSource() }
    : null;
