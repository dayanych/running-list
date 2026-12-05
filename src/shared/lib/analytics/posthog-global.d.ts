/** The part of the PostHog browser API the analytics wrapper uses */
interface PostHogGlobal {
  init(token: string, config: Record<string, unknown>): void;
  capture(
    event: string,
    properties?: Record<string, string>,
    options?: { send_instantly?: boolean },
  ): void;
  identify(
    distinctId: string,
    propertiesToSet?: Record<string, string>,
    propertiesToSetOnce?: Record<string, string>,
  ): void;
  reset(): void;
  register(properties: Record<string, string>): void;
  get_distinct_id?(): string | undefined;
}

interface Window {
  posthog?: PostHogGlobal;
}
