import { useTranslation } from 'react-i18next';

import {
  Toast,
  ToastAction,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  useToast,
} from '../shadcn';

/**
 * The eyebrow label is derived from the variant rather than supplied by the
 * caller, so every notification reads in the same voice
 */
const VARIANT_LABEL_KEY = {
  default: 'toast.default',
  success: 'toast.success',
  error: 'toast.error',
} as const;

export const Toaster = () => {
  const { toasts } = useToast();
  const { t } = useTranslation();

  return (
    <ToastProvider swipeDirection="up">
      {toasts.map(({ id, description, variant, action, ...props }) => (
        <Toast key={id} variant={variant} {...props}>
          <div className="flex min-w-0 flex-1 flex-col gap-1">
            <ToastTitle>
              {t(VARIANT_LABEL_KEY[variant || 'default'])}
            </ToastTitle>
            <ToastDescription>{description}</ToastDescription>
          </div>
          {action && (
            <ToastAction altText={action.label} onClick={action.onClick}>
              {action.label}
            </ToastAction>
          )}
          {variant === 'error' && <ToastClose />}
        </Toast>
      ))}
      <ToastViewport />
    </ToastProvider>
  );
};
