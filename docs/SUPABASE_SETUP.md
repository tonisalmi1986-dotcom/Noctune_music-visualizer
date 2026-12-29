# Supabase setup — NOCTUNE

This repository contains the first-pass schema for the planned account and community backend.

## 1. Connected project
The NOCTUNE Supabase project is already connected and the schema has been applied. Do not create a second project or re-run the starter SQL on the existing database.
- Project URL: https://aqmoeuslgmuerrnkaail.supabase.co
- Region: eu-west-1
- Browser key: publishable key only, stored in assets/js/supabase-config.js.
- Never commit a service-role key or database password.

## 2. Auth dashboard configuration
In Supabase Dashboard → Authentication → URL Configuration:
1. Set Site URL to the deployed GitHub Pages URL.
2. Add the deployed pages URLs for pages/auth-confirmed.html and pages/reset-password.html to Redirect URLs.
3. Keep email/password sign-in enabled and enable email confirmation.
4. Configure verified custom SMTP for production email delivery.

## 2. Configure the website
Create `docs/assets/js/supabase-config.js` locally from the example file. Set the project URL and anon/publishable key only. The anon key is designed for browser use when Row Level Security is correctly configured.

Do not commit private keys. Never expose a service-role key, database password, payment secret or admin token in GitHub Pages files.

## 3. Planned account features
- Supabase Auth: sign-up, sign-in, email verification, password reset.
- Profiles: public username and creator profile.
- Projects: draft, pending review, published, unlisted and private states.
- Reports: user reports with a private moderation workflow.
- Licenses: read-only entitlement records, updated by trusted server-side billing webhooks.

## 4. Billing
Do not implement a browser-only payment success flow. A future checkout must call a server-side Edge Function, create a provider checkout session, and only activate a license after a verified webhook. Do not store card details in Supabase. Before accepting payments, publish reviewed terms, refund/cancellation details and privacy information.

## 5. Community safety
Before public publishing is enabled, add moderation roles managed outside user-editable profile metadata, report review, rate limits, upload validation, file-size limits and clear community rules. Provide users with a way to report and remove their own content.

## 6. Local development
GitHub Pages is static hosting. Use a local static server (for example, VS Code Live Server) to test the `docs/` folder. Supabase credentials are configured only after the project exists.
