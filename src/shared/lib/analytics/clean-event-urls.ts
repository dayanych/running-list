/** Query parameters that name the channel of a visit and hold nothing personal */
const KEPT_QUERY_PARAMS = new Set([
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_content',
  'utm_term',
]);

const WEB_ADDRESS_PATTERN = /^https?:\/\//i;

/** rrweb event type that carries the page address of a recording */
const RECORDING_META_TYPE = 4;

type Values = Record<string, unknown>;

interface CapturedEvent {
  event: string;
  properties?: Values;
  $set?: Values;
  $set_once?: Values;
  [key: string]: unknown;
}

const isValues = (value: unknown): value is Values =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/**
 * Removes everything after the path of a web address except the utm
 * parameters, so sign-in codes, tokens and emails never reach analytics
 *
 * @param value - Any property value
 * @returns The cleaned address, or the value itself when it is not a web address
 */
export const cleanUrl = (value: string): string => {
  if (!WEB_ADDRESS_PATTERN.test(value)) return value;

  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return value;
  }

  const keptParams = [...url.searchParams].filter(([name]) =>
    KEPT_QUERY_PARAMS.has(name),
  );
  const query = new URLSearchParams(keptParams).toString();

  return `${url.origin}${url.pathname}${query ? `?${query}` : ''}`;
};

const cleanUrlValues = (values: Values): Values =>
  Object.fromEntries(
    Object.entries(values).map(([name, value]) => [
      name,
      typeof value === 'string' ? cleanUrl(value) : value,
    ]),
  );

const cleanHeatmapData = (data: Values): Values =>
  Object.entries(data).reduce<Record<string, unknown[]>>(
    (cleaned, [address, points]) => {
      const key = cleanUrl(address);
      const kept = cleaned[key] ?? [];

      return {
        ...cleaned,
        [key]: [...kept, ...(Array.isArray(points) ? points : [])],
      };
    },
    {},
  );

const cleanSnapshotData = (snapshots: unknown[]): unknown[] =>
  snapshots.map((snapshot) => {
    if (
      !isValues(snapshot) ||
      snapshot.type !== RECORDING_META_TYPE ||
      !isValues(snapshot.data) ||
      typeof snapshot.data.href !== 'string'
    ) {
      return snapshot;
    }

    return {
      ...snapshot,
      data: { ...snapshot.data, href: cleanUrl(snapshot.data.href) },
    };
  });

const cleanProperties = (properties: Values): Values => ({
  ...cleanUrlValues(properties),
  ...(isValues(properties.$set)
    ? { $set: cleanUrlValues(properties.$set) }
    : {}),
  ...(isValues(properties.$set_once)
    ? { $set_once: cleanUrlValues(properties.$set_once) }
    : {}),
  ...(isValues(properties.$heatmap_data)
    ? { $heatmap_data: cleanHeatmapData(properties.$heatmap_data) }
    : {}),
  ...(Array.isArray(properties.$snapshot_data)
    ? { $snapshot_data: cleanSnapshotData(properties.$snapshot_data) }
    : {}),
});

/**
 * Cleans every web address in a PostHog event before it is sent: page and
 * entry addresses, person properties, heatmap keys and recording addresses
 *
 * @param event - The event PostHog is about to send, or null when it was dropped
 * @returns A cleaned copy of the event, or null
 */
export const cleanEventUrls = (
  event: CapturedEvent | null,
): CapturedEvent | null => {
  if (!event) return null;

  return {
    ...event,
    ...(isValues(event.properties)
      ? { properties: cleanProperties(event.properties) }
      : {}),
    ...(isValues(event.$set) ? { $set: cleanUrlValues(event.$set) } : {}),
    ...(isValues(event.$set_once)
      ? { $set_once: cleanUrlValues(event.$set_once) }
      : {}),
  };
};
