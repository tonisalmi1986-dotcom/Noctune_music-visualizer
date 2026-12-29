# NOCTUNE Music Visualizer

Visualize your music before uploading it to streaming platforms.

## Creator platform
The companion website lives in [docs/](docs/). Enable GitHub Pages in **Settings → Pages** and choose **GitHub Actions** as the deployment source. The workflow in `.github/workflows/deploy-pages.yml` publishes the `docs/` directory on pushes to `main`.

## Included
- Responsive, animated NOCTUNE creator landing page.
- Community project showcase and creator documentation.
- Independent Noctune Command Centre concept.
- Compatibility and release information pages.
- Supabase starter schema for profiles, projects, likes, reports and license entitlements.
- GitHub Pages deployment workflow.

## Backend setup
See [Supabase setup](docs/SUPABASE_SETUP.md) and [schema](docs/supabase/schema.sql). Accounts, project publishing, moderation and paid licenses are **not active** until Supabase, secure server-side functions and a payment provider are configured. Never commit service-role keys or payment secrets.

## Current status
This is an initial front-end and backend foundation. Showcase cards and plan descriptions are placeholders, not live submissions or purchasable plans.
