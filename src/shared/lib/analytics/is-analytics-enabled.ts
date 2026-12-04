interface AnalyticsEnvironment {
  hostname: string;
  appUrl: string;
  key: string;
}

/**
 * Tells whether analytics may run on the current page
 *
 * @param params - Page host, production application URL and analytics key
 * @returns Whether the key is set and the page runs on the production host
 */
export const isAnalyticsEnabled = ({
  hostname,
  appUrl,
  key,
}: AnalyticsEnvironment): boolean => {
  if (key === '') return false;

  try {
    return hostname === new URL(appUrl).hostname;
  } catch {
    return false;
  }
};
