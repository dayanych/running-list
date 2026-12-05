import { useParams } from 'react-router-dom';

import { i18n } from '@/shared/i18n';
import { notify } from '@/shared/ui/toaster/notify';

export const useWeeksParams = () => {
  const { week, year } = useParams();

  if (!week || !year) {
    notify.error(i18n.t('errors.weekAddress'));
    throw new Error('Invalid params');
  }

  return { week: +week, year: +year };
};
