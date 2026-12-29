# Supabase setup — NOCTUNE

## Connected project

- Project: **Noctune**
- Project ref: `aqmoeuslgmuerrnkaail`
- Region: `eu-west-1`
- Status checked: `ACTIVE_HEALTHY`
- Browser configuration: `docs/assets/js/supabase-config.js` (publishable key only).

This repository uses the existing project. Do not create a duplicate project or rerun the original schema snapshot.

## Existing backend

The database already contains:
- Creator profiles and projects.
- Community posts, comments, reactions, categories, bookmarks, notifications and reports.
- Community moderator roster and moderation functions.
- Project sharing and license entitlement records.
- Public-read `community-assets` storage bucket with user-folder upload/delete policies.

The following extension was applied on 2026-12-29:
- `workspace_tasks`: per-user cloud tasks.
- `workspace_activity`: per-user activity timeline.
- `platform_admins`: protected first-party platform administrator roster.
- Moderator-only read access to pending projects and non-public community posts.
- `noctune_moderate_project`: guarded project approval/rejection/archive RPC.
- `noctune_is_moderator` now recognises either community moderators or platform administrators.

Reference SQL: `docs/supabase/workspace-admin-foundation.sql`.

## Browser configuration

`docs/assets/js/supabase-config.js` contains:
- Supabase project URL.
- Supabase publishable key.

Publishable keys are intended for browser use. Never put a Supabase secret key, legacy service-role key, database password, payment secret or webhook signing secret in `docs/`.

## Auth URL settings

In Supabase Dashboard → Authentication → URL Configuration set the Site URL to:

`https://tonisalmi1986-dotcom.github.io/Noctune_music-visualizer/`

Add these Redirect URLs:
- `https://tonisalmi1986-dotcom.github.io/Noctune_music-visualizer/pages/auth-confirmed.html`
- `https://tonisalmi1986-dotcom.github.io/Noctune_music-visualizer/pages/reset-password.html`
- Local development: `http://localhost:8000/**`

Enable email/password authentication and email confirmation. Configure a verified SMTP sender before public launch.

## Edge Function: admin-console

Source: `supabase/functions/admin-console/index.ts`.

Deploy from a local clone after installing the Supabase CLI and checking its current help:

```bash
supabase --help
supabase functions --help
supabase functions deploy admin-console --project-ref aqmoeuslgmuerrnkaail
```

The function requires a server-side Supabase secret key. Supabase injects `SUPABASE_SECRET_KEYS` for new key setups; the code also supports the legacy `SUPABASE_SERVICE_ROLE_KEY` environment variable. Confirm the key is configured in Dashboard → Edge Functions → Secrets. Never commit it.

The function:
- Verifies the caller's bearer session with Supabase Auth.
- Checks the caller against `public.platform_admins`.
- Lists users and license records.
- Allows platform admins to add/remove community moderators.

It does not expose a general-purpose service-role API and does not alter paid entitlements.

## Bootstrap the first platform administrator

There is intentionally no public self-registration for administrator privileges.

1. Register through `pages/login.html` and confirm your email.
2. In Supabase Dashboard → Authentication → Users, copy your account UUID.
3. In SQL Editor, run this once with your own UUID:

```sql
insert into public.platform_admins (user_id)
values ('YOUR_AUTH_USER_UUID')
on conflict (user_id) do nothing;
```

Platform administrators are also recognised as community moderators. The platform-admin roster is RLS-enabled and has no access grants for browser roles.

## Storage

The existing `community-assets` bucket is public-read and scopes uploads/deletes to the authenticated user's own folder. Before accepting public uploads at scale, review MIME types, file-size limits, image processing, moderation, abuse controls and retention.

## Billing and licenses

The `licenses` table is an entitlement record, not a checkout system. No payment provider is connected. Choose a provider and configure its signing secret in Edge Function Secrets before implementing checkout. A webhook must verify signatures, process retries idempotently and write entitlements server-side. Do not accept plan changes from browser input.

## Verification checklist

- Register and confirm a test account.
- Sign in, reset password and sign out.
- Create a project and task in Command Centre; reload and confirm they remain.
- Sign in with a second test account and confirm it cannot read the first account's drafts/tasks/activity.
- Submit a project and confirm it stays pending review.
- Confirm non-moderator users cannot approve or reject projects.
- Bootstrap a platform admin and test `admin-console`.
- Confirm a non-admin call to `admin-console` returns 403.
