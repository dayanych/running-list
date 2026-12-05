import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

import { usePageMeta } from '@/shared/lib';
import { Button, StatusScreen, statusScreenActionClassName } from '@/shared/ui';

export const NotFoundPage = () => {
  const { t } = useTranslation();

  usePageMeta({ title: t('notFound.metaTitle'), noindex: true });

  return (
    <StatusScreen
      marker="missing"
      title={t('notFound.title')}
      description={t('notFound.description')}
      actions={
        <Button asChild className={statusScreenActionClassName}>
          <Link to="/">{t('common.openThisWeek')}</Link>
        </Button>
      }
    />
  );
};
