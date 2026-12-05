import './styles/global.css';

import React, { lazy, Suspense } from 'react';
import ReactDOM from 'react-dom/client';

import { UnavailablePage } from '@/pages/unavailable';
import { appConfig } from '@/shared/config/app.config';
import { getCurrentLocale, i18n } from '@/shared/i18n';
import { initAnalytics, setAnalyticsLocale } from '@/shared/lib/analytics';
import { Loader } from '@/shared/ui/laoder';

const Application = lazy(() =>
  import('./application').then((module) => ({
    default: module.Application,
  })),
);

if (appConfig.isDisabled) {
  document.title = i18n.t('unavailable.metaTitle');
} else {
  initAnalytics();
  setAnalyticsLocale(getCurrentLocale());
  i18n.on('languageChanged', () => setAnalyticsLocale(getCurrentLocale()));
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {appConfig.isDisabled ? (
      <UnavailablePage />
    ) : (
      <Suspense fallback={<Loader fullScreen label={i18n.t('loading.app')} />}>
        <Application />
      </Suspense>
    )}
  </React.StrictMode>,
);
