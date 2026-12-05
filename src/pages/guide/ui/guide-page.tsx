import { useLayoutEffect } from 'react';
import { Trans, useTranslation } from 'react-i18next';
import { LuArrowRight, LuGlobe } from 'react-icons/lu';
import { Link } from 'react-router-dom';

import { routesPaths } from '@/shared/config';
import { settingsConfig } from '@/shared/config/settings.config';
import { usePageMeta } from '@/shared/lib';
import { Button, Footer, LanguageMenu, PageHeader } from '@/shared/ui';
import { HeaderAction } from '@/widgets/header';

import { GuideFigure } from './guide-figure';

const sections = [
  ['overview', 'guide.sections.overview'],
  ['first-task', 'guide.sections.firstTask'],
  ['daily-marks', 'guide.sections.dailyMarks'],
  ['next-week', 'guide.sections.nextWeek'],
  ['habits', 'guide.sections.habits'],
  ['account', 'guide.sections.account'],
  ['quick-reference', 'guide.sections.quickReference'],
] as const;

const marks = [
  {
    icon: '01-empty',
    labelKey: 'status.empty',
    descriptionKey: 'guide.dailyMarks.marks.empty',
  },
  {
    icon: '02-completed',
    labelKey: 'status.completed',
    descriptionKey: 'guide.dailyMarks.marks.completed',
  },
  {
    icon: '03-half-done',
    labelKey: 'status.partiallyCompleted',
    descriptionKey: 'guide.dailyMarks.marks.partiallyCompleted',
  },
  {
    icon: '04-moved',
    labelKey: 'status.delayed',
    descriptionKey: 'guide.dailyMarks.marks.delayed',
  },
  {
    icon: '05-cancelled',
    labelKey: 'status.failed',
    descriptionKey: 'guide.dailyMarks.marks.failed',
  },
] as const;

const strongComponents = { strong: <strong className="font-semibold" /> };

const sectionClassName = 'scroll-mt-8 border-t border-rule pt-10 sm:pt-12';

/** Explains weekly planning and daily marks without requiring an account */
export const GuidePage = () => {
  const { t } = useTranslation();

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, []);

  usePageMeta({
    title: t('guide.metaTitle'),
    description: t('guide.metaDescription'),
  });

  return (
    <>
      <a
        href="#guide-content"
        className="sr-only z-10 bg-background p-4 text-foreground focus:not-sr-only focus:absolute focus:left-4 focus:top-4"
      >
        {t('guide.skipLink')}
      </a>
      <PageHeader>
        <Button asChild variant="outline" className="h-11 rounded-none">
          <Link to="/">{t('guide.planMyWeek')}</Link>
        </Button>
        <LanguageMenu>
          <HeaderAction label={t('header.language')} icon={LuGlobe} compact />
        </LanguageMenu>
      </PageHeader>

      <main
        id="guide-content"
        tabIndex={-1}
        className="container pb-16 pt-12 focus:outline-none sm:pb-24 sm:pt-20"
      >
        <div className="max-w-3xl">
          <h1 className="type-hero max-w-xl text-balance">
            {t('guide.title')}
          </h1>
          <p className="type-lead mt-6 max-w-2xl text-ink-muted">
            {t('guide.lead')}
          </p>
        </div>

        <div className="mt-12 grid items-start gap-12 sm:mt-16 lg:grid-cols-[12rem_minmax(0,1fr)] lg:gap-16">
          <nav
            aria-label={t('guide.sectionsNavigation')}
            className="lg:sticky lg:top-8"
          >
            <p className="type-ui mb-3">{t('guide.inThisGuide')}</p>
            <ul className="grid gap-1 sm:grid-cols-2 lg:grid-cols-1">
              {sections.map(([id, titleKey]) => (
                <li key={id}>
                  <a
                    href={`#${id}`}
                    className="type-help flex min-h-11 items-center text-ink-muted underline-offset-4 hover:text-foreground hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4"
                  >
                    {t(titleKey)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className="min-w-0 max-w-2xl space-y-12 sm:space-y-16">
            <section id="overview" className={sectionClassName}>
              <h2 className="type-section">{t('guide.overview.title')}</h2>
              <p className="type-lead mt-4 text-ink-muted">
                {t('guide.overview.lead')}
              </p>
              <GuideFigure
                name="week-overview"
                alt={t('guide.overview.figureAlt')}
                caption={t('guide.overview.figureCaption')}
              />
              <dl className="mt-8 space-y-6">
                <div>
                  <dt className="type-task">
                    {t('guide.overview.wholeWeekTitle')}
                  </dt>
                  <dd className="type-help mt-1 text-ink-muted">
                    {t('guide.overview.wholeWeekText')}
                  </dd>
                </div>
                <div>
                  <dt className="type-task">
                    {t('guide.overview.partialTitle')}
                  </dt>
                  <dd className="type-help mt-1 text-ink-muted">
                    {t('guide.overview.partialText')}
                  </dd>
                </div>
                <div>
                  <dt className="type-task">
                    {t('guide.overview.carryTitle')}
                  </dt>
                  <dd className="type-help mt-1 text-ink-muted">
                    {t('guide.overview.carryText')}
                  </dd>
                </div>
              </dl>
            </section>

            <section id="first-task" className={sectionClassName}>
              <h2 className="type-section">{t('guide.firstTask.title')}</h2>
              <p className="type-lead mt-4 text-ink-muted">
                {t('guide.firstTask.lead')}
              </p>
              <ol className="type-lead mt-6 list-decimal space-y-3 pl-6 marker:text-ink-muted">
                <li>
                  <Trans
                    i18nKey="guide.firstTask.step1"
                    components={strongComponents}
                  />
                </li>
                <li>{t('guide.firstTask.step2')}</li>
                <li>{t('guide.firstTask.step3')}</li>
              </ol>
              <GuideFigure
                name="add-task"
                alt={t('guide.firstTask.figureAlt')}
                caption={t('guide.firstTask.figureCaption')}
              />
              <p className="type-help mt-6 text-ink-muted">
                {t('guide.firstTask.limit', {
                  max: settingsConfig.maxTasksPerWeek,
                })}
              </p>
              <p className="type-help mt-3 text-ink-muted">
                {t('guide.firstTask.reorder')}
              </p>
            </section>

            <section id="daily-marks" className={sectionClassName}>
              <h2 className="type-section">{t('guide.dailyMarks.title')}</h2>
              <p className="type-lead mt-4 text-ink-muted">
                {t('guide.dailyMarks.lead')}
              </p>
              <GuideFigure
                name="choose-status"
                alt={t('guide.dailyMarks.figureAlt')}
                caption={t('guide.dailyMarks.figureCaption')}
              />
              <dl className="mt-8 divide-y divide-rule">
                {marks.map((mark) => (
                  <div key={mark.icon} className="flex gap-5 py-5 first:pt-0">
                    <img
                      src={`/icons/${mark.icon}.svg`}
                      width={36}
                      height={36}
                      alt=""
                      className="mt-1 size-9 shrink-0"
                    />
                    <div>
                      <dt className="type-task">{t(mark.labelKey)}</dt>
                      <dd className="type-help mt-1 text-ink-muted">
                        {t(mark.descriptionKey)}
                      </dd>
                    </div>
                  </div>
                ))}
              </dl>
              <p className="type-help mt-4 text-ink-muted">
                {t('guide.dailyMarks.dotNote')}
              </p>
            </section>

            <section id="next-week" className={sectionClassName}>
              <h2 className="type-section">{t('guide.nextWeek.title')}</h2>
              <p className="type-lead mt-4 text-ink-muted">
                {t('guide.nextWeek.lead')}
              </p>
              <ol className="type-lead mt-6 list-decimal space-y-3 pl-6 marker:text-ink-muted">
                <li>{t('guide.nextWeek.step1')}</li>
                <li>
                  <Trans
                    i18nKey="guide.nextWeek.step2"
                    components={strongComponents}
                  />
                </li>
                <li>{t('guide.nextWeek.step3')}</li>
              </ol>
              <GuideFigure
                name="next-week"
                alt={t('guide.nextWeek.figureAlt')}
                caption={t('guide.nextWeek.figureCaption')}
              />
              <p className="type-help mt-6 text-ink-muted">
                {t('guide.nextWeek.copyNote')}
              </p>
              <p className="type-lead mt-8 text-ink-muted">
                {t('guide.nextWeek.pickerLead')}
              </p>
              <GuideFigure
                name="week-picker"
                alt={t('guide.nextWeek.pickerAlt')}
                caption={t('guide.nextWeek.pickerCaption')}
              />
            </section>

            <section id="habits" className={sectionClassName}>
              <h2 className="type-section">{t('guide.habits.title')}</h2>
              <p className="type-lead mt-4 text-ink-muted">
                {t('guide.habits.lead')}
              </p>
              <p className="type-lead mt-4 text-ink-muted">
                {t('guide.habits.daysNote')}
              </p>
              <GuideFigure
                name="habit-example"
                alt={t('guide.habits.figureAlt')}
                caption={t('guide.habits.figureCaption')}
              />
            </section>

            <section id="account" className={sectionClassName}>
              <h2 className="type-section">{t('guide.account.title')}</h2>
              <p className="type-lead mt-4 text-ink-muted">
                {t('guide.account.settings')}
              </p>
              <p className="type-lead mt-4 text-ink-muted">
                {t('guide.account.deletion')}
              </p>
            </section>

            <section id="quick-reference" className={sectionClassName}>
              <h2 className="type-section">
                {t('guide.quickReference.title')}
              </h2>
              <div className="mt-6 divide-y divide-rule">
                <details className="py-4">
                  <summary className="type-task cursor-pointer py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4">
                    {t('guide.quickReference.changeWeeksQuestion')}
                  </summary>
                  <p className="type-help pb-2 pt-3 text-ink-muted">
                    {t('guide.quickReference.changeWeeksAnswer')}
                  </p>
                </details>
                <details className="py-4">
                  <summary className="type-task cursor-pointer py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4">
                    {t('guide.quickReference.renameQuestion')}
                  </summary>
                  <p className="type-help pb-2 pt-3 text-ink-muted">
                    {t('guide.quickReference.renameAnswer')}
                  </p>
                </details>
                <details className="py-4">
                  <summary className="type-task cursor-pointer py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4">
                    {t('guide.quickReference.reorderQuestion')}
                  </summary>
                  <p className="type-help pb-2 pt-3 text-ink-muted">
                    {t('guide.quickReference.reorderAnswer')}
                  </p>
                </details>
                <details className="py-4">
                  <summary className="type-task cursor-pointer py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4">
                    {t('guide.quickReference.removeQuestion')}
                  </summary>
                  <p className="type-help pb-2 pt-3 text-ink-muted">
                    {t('guide.quickReference.removeAnswer')}
                  </p>
                </details>
                <details className="py-4">
                  <summary className="type-task cursor-pointer py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4">
                    {t('guide.quickReference.limitQuestion')}
                  </summary>
                  <p className="type-help pb-2 pt-3 text-ink-muted">
                    {t('guide.quickReference.limitAnswer', {
                      max: settingsConfig.maxTasksPerWeek,
                    })}
                  </p>
                </details>
              </div>
            </section>

            <div className={sectionClassName}>
              <Button asChild className="h-12 rounded-none px-6">
                <Link to="/">
                  {t('guide.planMyWeek')}
                  <LuArrowRight aria-hidden="true" className="ml-3 size-4" />
                </Link>
              </Button>
              <nav
                aria-label={t('guide.legalNavigation')}
                className="type-help mt-8 flex flex-wrap gap-x-6 gap-y-3 text-ink-muted"
              >
                <Link
                  to={`/${routesPaths.privacy}`}
                  className="min-h-11 content-center underline decoration-border underline-offset-4 transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {t('guide.privacy')}
                </Link>
                <Link
                  to={`/${routesPaths.terms}`}
                  className="min-h-11 content-center underline decoration-border underline-offset-4 transition-colors hover:text-foreground focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                >
                  {t('guide.terms')}
                </Link>
              </nav>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
};
