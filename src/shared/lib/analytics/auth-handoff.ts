/** Visit details carried through the Google sign-in redirect */
export type AuthHandoff = {
  anonymousId: string | null;
  source: string | null;
};

export const AUTH_HANDOFF_PARAMS = {
  marker: 'rl_auth',
  anonymousId: 'rl_aid',
  source: 'rl_src',
} as const;

const SOURCE_PATTERN = /^[A-Za-z0-9_-]{1,64}$/;
const ANONYMOUS_ID_PATTERN = /^[A-Za-z0-9-]{1,100}$/;

/**
 * Keeps a value only when it matches the allowed pattern
 *
 * @param value - Raw query parameter value
 * @param pattern - Pattern the whole value must match
 * @returns The value, or null when it is missing or invalid
 */
const pickValid = (value: string | null, pattern: RegExp): string | null =>
  value !== null && pattern.test(value) ? value : null;

/**
 * Builds the URL Google sign-in returns to, with the visit details attached
 *
 * @param origin - Application origin, without a trailing slash
 * @param handoff - Anonymous id and channel of the current visit
 * @returns Redirect URL on the application root
 */
export const buildAuthRedirectUrl = (
  origin: string,
  handoff: AuthHandoff,
): string => {
  const url = new URL('/', origin);

  url.searchParams.set(AUTH_HANDOFF_PARAMS.marker, '1');
  if (handoff.anonymousId) {
    url.searchParams.set(AUTH_HANDOFF_PARAMS.anonymousId, handoff.anonymousId);
  }
  if (handoff.source) {
    url.searchParams.set(AUTH_HANDOFF_PARAMS.source, handoff.source);
  }

  return url.toString();
};

/**
 * Picks the URL Google sign-in returns to
 *
 * @param origin - Application origin, without a trailing slash
 * @param handoff - Visit details, or null when analytics is off
 * @returns The bare origin without a handoff, otherwise the handoff URL
 */
export const resolveAuthRedirectUrl = (
  origin: string,
  handoff: AuthHandoff | null,
): string => (handoff ? buildAuthRedirectUrl(origin, handoff) : origin);

/**
 * Reads the visit details from a URL Google sign-in returned to
 *
 * @param search - Query string of the current URL
 * @returns The visit details, or null when the URL is not a sign-in return
 */
export const readAuthHandoff = (search: string): AuthHandoff | null => {
  const params = new URLSearchParams(search);

  if (params.get(AUTH_HANDOFF_PARAMS.marker) !== '1') return null;

  return {
    anonymousId: pickValid(
      params.get(AUTH_HANDOFF_PARAMS.anonymousId),
      ANONYMOUS_ID_PATTERN,
    ),
    source: pickValid(params.get(AUTH_HANDOFF_PARAMS.source), SOURCE_PATTERN),
  };
};

/**
 * Removes the sign-in hand-off parameters from a URL
 *
 * @param href - Full URL
 * @returns The URL with every other parameter and the hash kept
 */
export const stripAuthHandoff = (href: string): string => {
  const url = new URL(href);

  Object.values(AUTH_HANDOFF_PARAMS).forEach((name) =>
    url.searchParams.delete(name),
  );

  return url.toString();
};

/**
 * Reads the channel a visitor came from
 *
 * @param search - Query string of the current URL
 * @returns A valid utm_source value, or null
 */
export const readUtmSource = (search: string): string | null =>
  pickValid(new URLSearchParams(search).get('utm_source'), SOURCE_PATTERN);
