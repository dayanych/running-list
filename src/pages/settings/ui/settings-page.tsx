import { useLayoutEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { LuLoaderCircle, LuLogOut, LuMail, LuTrash2 } from 'react-icons/lu';

import { appConfig } from '@/shared/config';
import { changeLocale, SUPPORTED_LOCALES, useAppLocale } from '@/shared/i18n';
import { cn, usePageMeta, useUser } from '@/shared/lib';
import { Button, LOCALE_NAMES } from '@/shared/ui';

import { useSettingsPage } from '../lib/use-settings-page';

const sectionClassName =
  'grid gap-6 py-8 sm:py-10 md:grid-cols-[12rem_minmax(0,1fr)] md:gap-12';

/** Presents account information, session controls, and account deletion */
export const SettingsPage = () => {
  const user = useUser();
  const { t } = useTranslation();
  const locale = useAppLocale();
  const {
    closeDeleteConfirmation,
    deleteAccount,
    isDeleteConfirmationOpen,
    isDeletePending,
    isLogoutPending,
    logout,
    toggleDeleteConfirmation,
  } = useSettingsPage();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  usePageMeta({ title: t('settings.metaTitle'), noindex: true });

  if (!user) return null;

  return (
    <main className="container flex-1 pb-16 pt-12 sm:pb-24 sm:pt-20">
      <header className="max-w-2xl">
        <h1 className="type-hero text-balance">{t('settings.title')}</h1>
        <p className="type-lead mt-6 max-w-xl text-ink-muted">
          {t('settings.lead')}
        </p>
      </header>

      <div className="mt-12 max-w-3xl divide-y divide-rule border-y border-rule sm:mt-16">
        <section className={sectionClassName} aria-labelledby="account-heading">
          <div>
            <h2 id="account-heading" className="type-section">
              {t('settings.account.title')}
            </h2>
            <p className="type-help mt-2 text-ink-muted">
              {t('settings.account.description')}
            </p>
          </div>
          <dl className="min-w-0 divide-y divide-rule-faint">
            <div className="grid gap-1 pb-5 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6">
              <dt className="type-ui text-ink-muted">
                {t('settings.account.name')}
              </dt>
              <dd className="type-task min-w-0 break-words">
                {user.name || t('settings.account.notProvided')}
              </dd>
            </div>
            <div className="grid gap-1 pt-5 sm:grid-cols-[8rem_minmax(0,1fr)] sm:gap-6">
              <dt className="type-ui text-ink-muted">
                {t('settings.account.email')}
              </dt>
              <dd className="type-task min-w-0 break-words">{user.email}</dd>
            </div>
          </dl>
        </section>

        <section
          className={sectionClassName}
          aria-labelledby="language-heading"
        >
          <div>
            <h2 id="language-heading" className="type-section">
              {t('settings.language.title')}
            </h2>
            <p className="type-help mt-2 text-ink-muted">
              {t('settings.language.description')}
            </p>
          </div>
          <div
            role="group"
            aria-labelledby="language-heading"
            className="flex flex-wrap items-start gap-3"
          >
            {SUPPORTED_LOCALES.map((code) => (
              <Button
                key={code}
                type="button"
                variant="outline"
                lang={code}
                aria-pressed={locale === code}
                className={cn(
                  'h-11 rounded-none px-4',
                  locale === code && 'border-primary text-foreground',
                )}
                onClick={() => void changeLocale(code)}
              >
                {LOCALE_NAMES[code]}
              </Button>
            ))}
          </div>
        </section>

        <section className={sectionClassName} aria-labelledby="session-heading">
          <div>
            <h2 id="session-heading" className="type-section">
              {t('settings.session.title')}
            </h2>
            <p className="type-help mt-2 text-ink-muted">
              {t('settings.session.description')}
            </p>
          </div>
          <div className="flex items-start">
            <Button
              type="button"
              variant="outline"
              className="h-11 rounded-none px-4"
              disabled={isLogoutPending || isDeletePending}
              onClick={() => logout()}
            >
              {isLogoutPending ? (
                <LuLoaderCircle
                  aria-hidden="true"
                  className="mr-2 size-4 animate-spin motion-reduce:animate-none"
                />
              ) : (
                <LuLogOut aria-hidden="true" className="mr-2 size-4" />
              )}
              {isLogoutPending
                ? t('settings.session.loggingOut')
                : t('settings.session.logout')}
            </Button>
          </div>
        </section>

        {appConfig.supportEmail && (
          <section
            className={sectionClassName}
            aria-labelledby="feedback-heading"
          >
            <div>
              <h2 id="feedback-heading" className="type-section">
                {t('settings.feedback.title')}
              </h2>
              <p className="type-help mt-2 text-ink-muted">
                {t('settings.feedback.description')}
              </p>
            </div>
            <div className="flex items-start">
              <Button
                asChild
                variant="outline"
                className="h-11 rounded-none px-4"
              >
                <a href={`mailto:${appConfig.supportEmail}`}>
                  <LuMail aria-hidden="true" className="mr-2 size-4" />
                  {t('settings.feedback.send')}
                </a>
              </Button>
            </div>
          </section>
        )}

        <section
          className={sectionClassName}
          aria-labelledby="deletion-heading"
        >
          <div>
            <h2 id="deletion-heading" className="type-section text-destructive">
              {t('settings.deletion.title')}
            </h2>
            <p className="type-help mt-2 text-ink-muted">
              {t('settings.deletion.description')}
            </p>
          </div>
          <div className="min-w-0">
            <p className="type-lead text-ink-muted">
              {t('settings.deletion.warning')}
            </p>
            <Button
              type="button"
              variant="outline"
              className="mt-5 h-11 rounded-none border-destructive px-4 text-destructive hover:border-destructive hover:bg-destructive-wash hover:text-destructive focus-visible:ring-destructive"
              aria-expanded={isDeleteConfirmationOpen}
              aria-controls="delete-account-confirmation"
              disabled={isLogoutPending || isDeletePending}
              onClick={toggleDeleteConfirmation}
            >
              <LuTrash2 aria-hidden="true" className="mr-2 size-4" />
              {t('settings.deletion.button')}
            </Button>

            {isDeleteConfirmationOpen && (
              <div
                id="delete-account-confirmation"
                className="mt-6 border border-destructive bg-destructive-wash p-5 sm:p-6"
              >
                <h3 className="type-task">
                  {t('settings.deletion.confirmTitle')}
                </h3>
                <p className="type-help mt-2 max-w-xl text-ink-secondary">
                  {t('settings.deletion.confirmDescription')}
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Button
                    type="button"
                    variant="destructive"
                    className="h-11 rounded-none px-4"
                    disabled={isDeletePending}
                    onClick={() => deleteAccount()}
                  >
                    {isDeletePending && (
                      <LuLoaderCircle
                        aria-hidden="true"
                        className="mr-2 size-4 animate-spin motion-reduce:animate-none"
                      />
                    )}
                    {isDeletePending
                      ? t('settings.deletion.deleting')
                      : t('settings.deletion.confirm')}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    className="h-11 rounded-none px-4"
                    disabled={isDeletePending}
                    onClick={closeDeleteConfirmation}
                  >
                    {t('settings.deletion.keep')}
                  </Button>
                </div>
                <p className="sr-only" aria-live="polite">
                  {isDeletePending ? t('settings.deletion.deletingStatus') : ''}
                </p>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
};
