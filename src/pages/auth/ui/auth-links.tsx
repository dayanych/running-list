import { useTranslation } from 'react-i18next';
import { LuGlobe } from 'react-icons/lu';
import { Link } from 'react-router-dom';

import { appConfig, routesPaths } from '@/shared/config';
import { cn } from '@/shared/lib';
import { LanguageMenu } from '@/shared/ui';

const linkClassName =
  'underline decoration-border underline-offset-4 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4';

/** Links a guest to the guide, the legal documents, and support */
export const AuthLinks = () => {
  const { t } = useTranslation();

  return (
    <>
      <p className="type-help mt-8 text-ink-muted">
        {t('auth.newToApp')}{' '}
        <Link to={`/${routesPaths.guide}`} className={linkClassName}>
          {t('auth.readGuide')}
        </Link>
      </p>
      <div className="type-help mt-2 flex flex-wrap gap-x-6 text-ink-muted">
        <nav aria-label={t('auth.legalNavigation')} className="flex gap-6">
          <Link
            to={`/${routesPaths.privacy}`}
            className={cn(linkClassName, 'min-h-11 content-center')}
          >
            {t('auth.privacy')}
          </Link>
          <Link
            to={`/${routesPaths.terms}`}
            className={cn(linkClassName, 'min-h-11 content-center')}
          >
            {t('auth.terms')}
          </Link>
        </nav>
        <LanguageMenu align="start">
          <button
            type="button"
            className="group inline-flex min-h-11 items-center gap-1.5 transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
          >
            <LuGlobe aria-hidden="true" className="size-4" strokeWidth={1.5} />
            <span className="underline decoration-border underline-offset-4">
              {t('header.language')}
            </span>
          </button>
        </LanguageMenu>
      </div>
      {appConfig.supportEmail && (
        <p className="type-help mt-6 text-ink-muted">
          {t('auth.troubleSigningIn')}{' '}
          <a
            href={`mailto:${appConfig.supportEmail}`}
            className="underline decoration-border underline-offset-4 transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
          >
            {appConfig.supportEmail}
          </a>
        </p>
      )}
    </>
  );
};
