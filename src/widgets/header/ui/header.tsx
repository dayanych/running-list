import { useTranslation } from 'react-i18next';
import { LuBookOpen, LuGlobe, LuSettings } from 'react-icons/lu';

import { routesPaths } from '@/shared/config';
import { LanguageMenu, PageHeader } from '@/shared/ui';

import { useHeader } from '..';
import { HeaderAction } from './header-action';

export const Header = () => {
  const { user } = useHeader();
  const { t } = useTranslation();

  if (!user) {
    return null;
  }

  return (
    <PageHeader>
      <HeaderAction
        label={t('header.guide')}
        icon={LuBookOpen}
        to={`/${routesPaths.guide}`}
      />
      <HeaderAction
        label={t('header.settings')}
        icon={LuSettings}
        to={`/${routesPaths.settings}`}
      />
      <LanguageMenu>
        <HeaderAction label={t('header.language')} icon={LuGlobe} compact />
      </LanguageMenu>
    </PageHeader>
  );
};
