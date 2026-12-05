import { useTranslation } from 'react-i18next';

export const Logo = () => {
  const { t } = useTranslation();

  return (
    <div className="size-8 shrink-0">
      <img src="/logo.svg" alt={t('common.logoAlt')} className="size-full" />
    </div>
  );
};
