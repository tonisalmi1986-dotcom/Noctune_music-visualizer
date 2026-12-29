# NOCTUNE Music Visualizer

**Your sound. Your universe.** NOCTUNE is a creative workspace for music visualizers, artwork, creator projects and community discovery.

## Repository

- Public website: `docs/` (GitHub Pages).
- Creator Command Centre: `docs/pages/command.html`.
- Supabase browser client: `docs/assets/js/`.
- Supabase Edge Function: `supabase/functions/admin-console/`.
- Database reference: `docs/supabase/`.
- Video scripts and demo storyboard: `docs/VIDEOS/`.
- GitHub Pages workflow: `.github/workflows/deploy-pages.yml`.

## What is included

### Creator platform
- Responsive NOCTUNE landing page with animated background.
- Supabase email/password registration, sign-in, email confirmation and password recovery.
- Protected Command Centre with cloud-saved projects, tasks and activity.
- Community project submission flow with moderator approval.
- Public feed of approved projects and project reporting.
- Moderator console for pending project review, community reports and post moderation.
- Account page showing the current license entitlement.
- Server-side platform administrator function for user directory, moderator assignment and license overview.

### Database and security
The existing Supabase project already includes profiles, projects, community posts, comments, reactions, reports, notifications, bookmarks, project shares and license records. The 2026-12-29 extension adds workspace tasks/activity and a protected platform administrator roster.

All user-owned workspace data is protected by Row Level Security. Browser clients use only the publishable key. Privileged administration is handled by an Edge Function that checks a server-managed administrator roster.

### Documentation
- [Installation and setup](docs/INSTALLATION.md)
- [Usage guide](docs/USAGE.md)
- [Supabase setup](docs/SUPABASE_SETUP.md)
- [Admin guide](docs/ADMIN_GUIDE.md)
- [Security model](docs/SECURITY.md)
- [Video production pack](docs/VIDEOS/README.md)

## Quick start

1. Open the [NOCTUNE website](https://tonisalmi1986-dotcom.github.io/Noctune_music-visualizer/).
2. Create an account and confirm your email.
3. Sign in and open the Command Centre.
4. Create a project and add tasks.
5. Use Community → Publish a project to submit work for moderator review.

For local preview:

```powershell
py -m http.server 8000 --directory docs
```

Open `http://localhost:8000`.

## Supabase project

The repository is configured for the existing **Noctune** Supabase project in `eu-west-1`. The public browser configuration is in `docs/assets/js/supabase-config.js`. Read [Supabase setup](docs/SUPABASE_SETUP.md) before changing the backend.

The original schema snapshot in `docs/supabase/schema.sql` describes the initial foundation and is not a script to rerun on the connected project. The additional applied schema is documented in `docs/supabase/workspace-admin-foundation.sql`.

## Platform administrator setup

The first platform administrator must be bootstrapped manually by inserting their authenticated user UUID into `public.platform_admins`. See [Installation — first administrator](docs/INSTALLATION.md#7-bootstrap-the-first-platform-administrator).

Deploy `supabase/functions/admin-console/index.ts` using the Supabase CLI. The Edge Function requires a server-side Supabase secret key. Never put this key in GitHub Pages or commit it to Git.

## Deployment

GitHub Pages uses GitHub Actions. In repository **Settings → Pages**, choose **GitHub Actions** as the source. The workflow deploys the `docs/` directory when relevant files are pushed to `main`.

Check the [Actions history](https://github.com/tonisalmi1986-dotcom/Noctune_music-visualizer/actions) and confirm the latest run is successful before sharing a release.

## Important status notes

- Community submissions are pending until a moderator approves them.
- The admin console requires a manually bootstrapped platform administrator.
- License records can be displayed, but **checkout and payment processing are not enabled**.
- No payment provider or webhook secret has been configured.
- Video scripts and a promo storyboard are included; generated promo footage and real screen-recorded tutorials are separate production deliverables.
- GitHub Pages is static hosting. It is not a private backend and must not contain secrets.

## Contributing

Use a feature branch, keep credentials out of source control, test RLS with separate accounts, and verify the Pages workflow before merging changes.
