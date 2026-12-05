import { appConfig, routesPaths } from '@/shared/config';

import { LegalPageLayout } from './legal-page-layout';

const UPDATED_AT = 'December 5, 2026';

const contact = appConfig.supportEmail ? (
  <a href={`mailto:${appConfig.supportEmail}`}>{appConfig.supportEmail}</a>
) : (
  'the support address published by Running List'
);

const sections = [
  {
    id: 'information-we-collect',
    title: 'Information we collect',
    content: (
      <>
        <p>
          Running List processes the information needed to operate and to
          understand how it is used.
        </p>
        <ul>
          <li>
            <strong className="font-semibold text-foreground">
              Google account information.
            </strong>{' '}
            When you sign in with Google, we receive your Google account
            identifier, name, and email address. We never receive your Google
            password and do not request access to Google Drive, Calendar,
            contacts, or email.
          </li>
          <li>
            <strong className="font-semibold text-foreground">
              Content you create.
            </strong>{' '}
            We store task titles, task colors and order, the weeks associated
            with tasks, and the daily progress marks you choose.
          </li>
          <li>
            <strong className="font-semibold text-foreground">
              Technical information.
            </strong>{' '}
            Our hosting, database, and analytics providers may process routine
            request information such as IP address, browser details, and
            timestamps for security, reliability, troubleshooting, and the
            product analytics described below. Your browser stores the session
            information needed to keep you signed in and the interface language
            you choose.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: 'how-we-use-information',
    title: 'How we use information',
    content: (
      <>
        <p>We use your information to:</p>
        <ul>
          <li>authenticate your account and keep it secure;</li>
          <li>save, display, and synchronize your weekly tasks and marks;</li>
          <li>respond to support and data-rights requests;</li>
          <li>
            understand how Running List is used and improve it, through product
            analytics;
          </li>
          <li>maintain, troubleshoot, and protect Running List.</li>
        </ul>
        <p>
          We do not sell or rent personal information. Running List does not use
          your tasks for advertising and does not include third-party
          advertising trackers.
        </p>
      </>
    ),
  },
  {
    id: 'product-analytics',
    title: 'Product analytics',
    content: (
      <>
        <p>
          Running List uses PostHog to understand how the application is used.
          PostHog stores this information in the European Union.
        </p>
        <ul>
          <li>
            <strong className="font-semibold text-foreground">
              What is recorded.
            </strong>{' '}
            Pages you open and leave, where on a page you click and scroll, the
            source of your visit when the link you followed named one, and these
            actions: signing in, creating an account, adding a task, copying a
            task to the next week, and setting a daily mark. Each record also
            includes the interface language, your browser, operating system,
            device type, screen size, and an approximate location derived from
            your IP address.
          </li>
          <li>
            <strong className="font-semibold text-foreground">
              Session recordings.
            </strong>{' '}
            Recordings show clicks and the page layout. All text on the page and
            everything you type are hidden before a recording leaves your
            browser.
          </li>
          <li>
            <strong className="font-semibold text-foreground">
              What is linked to you.
            </strong>{' '}
            After you sign in, these records are linked to your account
            identifier. Task titles, your name, and your email address are never
            sent to PostHog.
          </li>
          <li>
            <strong className="font-semibold text-foreground">
              No cookies.
            </strong>{' '}
            Analytics uses no cookies or other browser storage, so there is
            nothing to accept or decline.
          </li>
        </ul>
        <p>
          Analytics records are kept for up to one year. To have yours deleted
          sooner, email {contact}.
        </p>
      </>
    ),
  },
  {
    id: 'service-providers',
    title: 'Service providers',
    content: (
      <>
        <p>
          Running List relies on a small number of service providers that
          process information on our behalf:
        </p>
        <ul>
          <li>
            <a href="https://policies.google.com/privacy">Google</a> provides
            account sign-in.
          </li>
          <li>
            <a href="https://supabase.com/privacy">Supabase</a> provides
            authentication and database hosting.
          </li>
          <li>
            <a href="https://vercel.com/legal/privacy-notice">Vercel</a>{' '}
            provides application hosting and delivery.
          </li>
          <li>
            <a href="https://posthog.com/privacy">PostHog</a> provides product
            analytics, with data stored in the European Union.
          </li>
        </ul>
        <p>
          We may also disclose information when required by law or when
          reasonably necessary to protect users, Running List, or the public. We
          do not share personal information with third parties for their own
          marketing.
        </p>
      </>
    ),
  },
  {
    id: 'retention-and-control',
    title: 'Retention and your choices',
    content: (
      <>
        <p>
          We keep account information and saved content while your account is
          active or as needed to provide Running List. You can edit or delete
          tasks and daily marks in the application.
        </p>
        <p>
          You can permanently delete your account and its associated content
          from Settings. Account deletion cannot be undone. To request a copy of
          your information or correct account information, email {contact}. We
          may need to verify that the request comes from the account owner.
          Limited information may remain temporarily in backups, security
          records, or logs when required for legitimate operational or legal
          reasons.
        </p>
      </>
    ),
  },
  {
    id: 'security-and-transfers',
    title: 'Security and data location',
    content: (
      <>
        <p>
          We use access controls and the security features provided by Google,
          Supabase, Vercel, and PostHog to protect information. No online
          service can guarantee absolute security, so please contact us if you
          believe your account has been compromised.
        </p>
        <p>
          These providers may process information in countries other than the
          one where you live. Their privacy notices explain the safeguards they
          apply to international data transfers.
        </p>
      </>
    ),
  },
  {
    id: 'children',
    title: 'Children',
    content: (
      <p>
        Running List is not directed to children under 13, and we do not
        knowingly collect personal information from children under 13. If you
        believe a child has provided personal information, email {contact} so we
        can review and remove it.
      </p>
    ),
  },
  {
    id: 'changes-and-contact',
    title: 'Changes and contact',
    content: (
      <>
        <p>
          We may update this policy when Running List or its service providers
          change. The effective date at the top of this page identifies the
          current version. Material changes will be communicated in a reasonable
          way before they take effect when required.
        </p>
        <p>Questions or privacy requests can be sent to {contact}.</p>
      </>
    ),
  },
];

/** Presents the public Running List privacy policy */
export const PrivacyPage = () => (
  <LegalPageLayout
    title="Privacy Policy"
    summary="This policy explains what Running List collects, why it is needed, and the choices you have about your information."
    updatedAt={UPDATED_AT}
    sections={sections}
    relatedLabel="Terms of Service"
    relatedPath={`/${routesPaths.terms}`}
  />
);
