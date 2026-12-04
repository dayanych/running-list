import { isEnvFlagEnabled } from './is-env-flag-enabled';

export const appConfig = {
  supportEmail: import.meta.env.VITE_APP_EMAIL ?? '',
  appUrl: import.meta.env.VITE_APP_URL ?? '',
  posthogKey: import.meta.env.VITE_POSTHOG_KEY ?? '',
  isDisabled: isEnvFlagEnabled(import.meta.env.VITE_APP_DISABLED),
};
