import { toast, type ToastActionOptions } from '../shadcn/use-toast';

const SUCCESS_DURATION = 3500;
const ERROR_DURATION = 10000;
const INFO_DURATION = 6000;

/** Leaves time to notice a mistake and reach for the button */
const ACTION_DURATION = 10000;

/**
 * Application wide notifications
 *
 * Imported from this module rather than the `@/shared/ui` barrel so that
 * `shared/lib` can report errors without closing an import cycle
 */
export const notify = {
  /**
   * Confirms an action whose result the user cannot see on screen
   *
   * @param message - Sentence describing what happened
   * @param action - Button offered next to the message, such as undo
   */
  success: (message: string, action?: ToastActionOptions) =>
    toast({
      variant: 'success',
      description: message,
      duration: action ? ACTION_DURATION : SUCCESS_DURATION,
      action,
    }),

  /**
   * Explains why nothing happened when it is not a failure
   *
   * @param message - Sentence describing the reason
   */
  info: (message: string) =>
    toast({
      variant: 'default',
      description: message,
      duration: INFO_DURATION,
    }),

  /**
   * Reports a failure
   *
   * @param message - Sentence describing what went wrong
   * @param action - Button offered next to the message, such as a retry
   */
  error: (message: string, action?: ToastActionOptions) =>
    toast({
      variant: 'error',
      description: message,
      duration: ERROR_DURATION,
      action,
    }),
};
