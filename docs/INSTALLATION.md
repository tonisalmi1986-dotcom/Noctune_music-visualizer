# NOCTUNE installation guide

This repository contains the public NOCTUNE website, a browser-based Command Centre and a Supabase backend.

## 1. Requirements

- A GitHub account with access to the NOCTUNE repository.
- A Supabase account and access to the **Noctune** project.
- A modern browser (Edge, Chrome, Firefox or Safari).
- Git is optional for ordinary website use, but recommended for development.

## 2. Open the hosted website

After GitHub Pages deployment completes, open:

- Website: https://tonisalmi1986-dotcom.github.io/Noctune_music-visualizer/
- Sign in: https://tonisalmi1986-dotcom.github.io/Noctune_music-visualizer/pages/login.html
- Command Centre: https://tonisalmi1986-dotcom.github.io/Noctune_music-visualizer/pages/command.html

If the site does not load, open the repository's Actions tab and inspect the latest **Deploy NOCTUNE Pages** workflow. In repository Settings → Pages, the source must be **GitHub Actions**.

## 3. Local website preview

From the repository root, run a static server:

```powershell
py -m http.server 8000 --directory docs
```

Then open http://localhost:8000. Do not open HTML files directly with file:// because browser modules, redirects and Supabase authentication need an HTTP origin.

For local authentication testing, add http://localhost:8000/** to Supabase Authentication → URL Configuration → Redirect URLs. Keep the deployed Pages URL as the production Site URL.

## 4. Supabase project

The repository is configured for the existing Supabase project named **Noctune** in eu-west-1. Browser configuration is in `docs/assets/js/supabase-config.js` and contains only the public publishable key.

The database already has profiles, projects, community posts, comments, reactions, reports, moderator records, notifications, bookmarks, project sharing and licenses. The workspace extension adds cloud tasks, workspace activity and a protected platform-admin roster.

Do not rerun the original `docs/supabase/schema.sql` on the existing project. The workspace extension has already been applied; its reference SQL is `docs/supabase/workspace-admin-foundation.sql`.

## 5. Authentication settings

In Supabase Dashboard → Authentication → URL Configuration:

- Site URL: `https://tonisalmi1986-dotcom.github.io/Noctune_music-visualizer/`
- Redirect URL: `https://tonisalmi1986-dotcom.github.io/Noctune_music-visualizer/pages/auth-confirmed.html`
- Password recovery URL: `https://tonisalmi1986-dotcom.github.io/Noctune_music-visualizer/pages/reset-password.html`
- For local testing, add the localhost URLs separately.

Enable email/password sign-in and email confirmation. Configure a verified SMTP provider before public launch; default email limits are not a production mail service.

## 6. Deploy the administrator function

The source is `supabase/functions/admin-console/index.ts`. It uses a server-only Supabase secret key and checks the caller against `public.platform_admins` before allowing user or license administration.

Deploy with the Supabase CLI after installing it and checking the installed command syntax:

```bash
supabase --help
supabase functions --help
supabase functions deploy admin-console --project-ref aqmoeuslgmuerrnkaail
```

The function expects Supabase's injected `SUPABASE_URL` and `SUPABASE_SECRET_KEYS` (or the legacy `SUPABASE_SERVICE_ROLE_KEY`) environment values. Confirm the secret key exists in Supabase Dashboard → Edge Functions → Secrets. Never paste a secret key into this repository or a browser file.

## 7. Bootstrap the first platform administrator

1. Create your account through the NOCTUNE sign-up page.
2. In Supabase Dashboard → Authentication → Users, copy your own user UUID.
3. Open SQL Editor and run the following, replacing the placeholder with your own UUID:

```sql
insert into public.platform_admins (user_id)
values ('YOUR_AUTH_USER_UUID')
on conflict (user_id) do nothing;
```

This is a deliberate one-time manual step. There is no public self-service admin promotion endpoint. Platform admins are automatically treated as community moderators. Only a platform admin can grant or remove community moderator access through the Edge Function.

## 8. Storage

The existing `community-assets` bucket is public-read and restricts uploads to each authenticated user's own folder. It allows images and MP4/WebM video. Review file size and MIME limits in Supabase Storage before opening public uploads to everyone.

## 9. Billing

No checkout is active. Choose a payment provider and configure its account, webhook signing secret, tax/legal details and production return URLs before enabling payments. Entitlements must be written only after a verified webhook or a trusted, audited administrative action. Never trust a plan name sent by a browser.

## 10. Production checklist

- Test registration, email confirmation, login, reset and logout with separate test accounts.
- Test RLS using a second account and confirm it cannot read or modify another user's drafts, tasks or activity.
- Bootstrap the first platform administrator manually.
- Deploy and test the Edge Function with a non-admin (must return 403) and an admin (must succeed).
- Review upload limits, content rules, report handling, backups and retention.
- Confirm GitHub Pages deployment succeeded before sharing the production URL.
