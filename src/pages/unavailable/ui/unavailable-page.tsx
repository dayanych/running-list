import { useTranslation } from 'react-i18next';

import { Button } from '@/shared/ui/shadcn/button';
import {
  StatusScreen,
  statusScreenActionClassName,
} from '@/shared/ui/status-screen';

/** Renders the full-screen temporary unavailability message */
export const UnavailablePage = () => {
  const { t } = useTranslation();

  return (
    <StatusScreen
      marker="paused"
      title={t('unavailable.title')}
      description={t('unavailable.description')}
      actions={
        <Button asChild className={statusScreenActionClassName}>
          <a href="/">{t('common.tryAgain')}</a>
        </Button>
      }
    />
  );
};
