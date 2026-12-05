import { useTranslation } from 'react-i18next';
import { Outlet } from 'react-router-dom';

import { Loader } from '@/shared/ui';

import { useAuthInjector } from '../lib/use-auth-injector';

export const AuthInjector = () => {
  const { isLoading } = useAuthInjector();
  const { t } = useTranslation();

  if (isLoading) {
    return <Loader label={t('loading.account')} />;
  }

  return <Outlet />;
};
