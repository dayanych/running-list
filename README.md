# Running List

Weekly task tracking application.

## Local setup

```bash
npm ci
```

Copy `.env.example` to `.env`, then set:

```dotenv
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-browser-safe-anon-or-publishable-key
VITE_APP_EMAIL=your-support-email@example.com
VITE_APP_URL=https://runninglist.app
```

The support email is shown in the application footer and on the public privacy
and terms pages. Set the same variables in the production deployment.

Product analytics uses PostHog (EU region). Set `VITE_POSTHOG_KEY` to the
public project key in the production deployment only. PostHog starts only when
the page host matches `VITE_APP_URL`, stores nothing in the browser, and sends
its requests through the `/ingest` proxy routes in `vercel.json`.

Run `supabase/migrations/20260925000000_create_running_list_schema.sql` in
the Supabase SQL Editor. The migration creates the application tables, profile
trigger, indexes, and Row Level Security policies.

Deploy the authenticated account-deletion Edge Function:

```bash
supabase functions deploy delete-account
```

The function uses Supabase's built-in URL, anonymous key, and service-role key
environment variables. Never expose the service-role key to the browser.

In Supabase Auth, enable the Google provider and add both the local application
URL and the production application URL to the allowed redirect URLs.

Start the application:

```bash
npm run dev
```
