# NOCTUNE security model

## Trust boundaries

- GitHub Pages serves static HTML, CSS and JavaScript. It is not a secret store and cannot enforce private page access.
- Supabase Auth identifies users and issues sessions.
- Postgres Row Level Security enforces ownership for profiles, projects, tasks, activity, reports and licenses.
- Edge Functions handle privileged operations. The `admin-console` function verifies the bearer session and checks the private administrator roster before using its server-only key.

A client-side route guard improves navigation but is not an authorization boundary. Every sensitive database operation must be protected by RLS or a trusted backend.

## Key handling

The browser may contain the Supabase publishable key. It must never contain a Supabase secret/service-role key, database password, payment secret, webhook signing secret or admin token. Keep local `.env` files out of Git. Rotate any secret accidentally committed.

## Authorization

- Never use user-editable `user_metadata` as an authorization source.
- Do not let users update their own license plan or status.
- Do not let creators publish their own submissions by changing a status field.
- Use guarded moderation RPCs for publishing and removal.
- Keep platform administrator membership server/database managed.
- Test RLS with two different user accounts.

## Uploads and community safety

The existing public-read `community-assets` bucket scopes uploads to each user's own folder. Before broad launch, review the bucket's size and MIME constraints, image/video processing, malware and abuse controls, and retention rules. Public assets should not contain personal or confidential material.

Provide accessible report flows, clear community standards, moderator review and an appeal/contact path. Minimise collected personal data and avoid unnecessary analytics.

## Billing

Payments are not enabled. Before adding checkout, choose a provider, validate webhook signatures, handle retries idempotently, map provider events to a server-owned entitlement record and log all changes. Do not store card data. Do not trust client-side success redirects.

## Security testing

- Anonymous visitor cannot access protected account data.
- User A cannot read or update User B's projects, tasks or activity.
- User A cannot assign themselves a moderator or administrator role.
- Creator cannot approve their own pending project.
- A non-moderator cannot call moderation RPCs.
- A non-platform-admin receives 403 from `admin-console`.
- A platform admin can perform only the documented actions.
- Public community feed exposes only published public projects/posts.
