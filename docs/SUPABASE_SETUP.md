# Supabase setup — NOCTUNE

Supabase Auth and the first database security layer are now connected to this repository.

## Connected project
- Project URL: https://aqmoeuslgmuerrnkaail.supabase.co
- Region: eu-west-1
- Browser configuration: docs/assets/js/supabase-config.js (publishable key only).
- Never expose a service-role key, database password, or other secret in GitHub Pages files.

## Required dashboard settings
In Supabase Dashboard → Authentication → URL Configuration:
1. Set Site URL to the deployed GitHub Pages URL.
2. Add the deployed URLs for pages/auth-confirmed.html and pages/reset-password.html to Redirect URLs.
3. Ensure email/password sign-in is enabled and enable email confirmation.
4. Configure verified custom SMTP before production use.

## Implemented routes
- Public: index.html, project discovery and documentation.
- Account: pages/login.html supports sign-in, registration, and password-reset email requests.
- Email confirmation: pages/auth-confirmed.html.
- Password update: pages/reset-password.html.
- Protected UI route: pages/command.html requires an active Supabase session and supports sign-out.

GitHub Pages is static hosting. The JavaScript route guard is a user-interface gate, not a way to make an HTML file secret. Do not place private information or privileged operations in static files. Supabase Row Level Security is the real data-access boundary.

## Database security
The applied schema contains profiles, projects, likes, reports, and license-entitlement tables. RLS is enabled on all five exposed tables. Profile creation runs through a trigger function in the non-exposed private schema. Users cannot grant themselves moderator or paid-license status through browser metadata.

Project owners can create and edit their own drafts, but browser clients cannot publish projects by changing status. Moderation and license updates must be handled by trusted server-side processes.

## Still to implement
- Command Centre projects and tasks currently remain in browser local storage; cloud workspace sync is not yet connected.
- Add moderator-role management, report review, upload validation, and rate limits before enabling public publishing.
- Add billing only through a verified payment-provider webhook and trusted server-side entitlement updates.
- Test sign-up, email confirmation, login, password recovery, sign-out, and RLS with separate test accounts before launch.

## Local testing
Serve the docs/ folder with a local static server. Configure the local origin in Supabase Redirect URLs if you test confirmation or password reset locally.