# NOCTUNE administration guide

## Roles

- **Creator:** manages their own profile, projects, tasks and submissions.
- **Community moderator:** reviews community posts and reports and reviews project submissions.
- **Platform administrator:** a trusted operator listed in `public.platform_admins`. Platform administrators are also moderators and can use the server-side admin console to view user and license records and manage moderator assignments.

Do not use user-editable profile metadata to grant roles. The platform-admin roster has RLS enabled and no browser grants. It is managed through the database by an existing trusted operator.

## First administrator

Create a normal account, copy its UUID from Supabase Authentication → Users, then insert it into `public.platform_admins` using the SQL snippet in [Installation](INSTALLATION.md#7-bootstrap-the-first-platform-administrator). Do not add a public admin registration button.

## Moderation workflow

1. Open `pages/admin.html` while signed in.
2. The page checks `noctune_is_moderator()` before loading moderation data.
3. Review project submissions in the pending queue.
4. Approve or reject a project. Approval changes its status to `published`; rejection marks it `rejected`.
5. Review community reports. Hide, restore or remove the reported post using the existing guarded RPC.
6. Mark the report resolved or dismissed after review.

Keep a short, factual record of moderation decisions. Do not publish reporter details or private drafts.

## Platform administration

The `admin-console` Edge Function requires a valid user session and a matching `platform_admins` row. It provides:
- Paginated user directory.
- Moderator assignment and removal.
- Read-only license entitlement overview.

The function never returns a service key. The service key stays in the Edge Function environment and must never be added to frontend JavaScript.

## Account restrictions

The admin console in this release does not expose permanent bans, password resets, email changes or account deletion. Use Supabase's official Auth administration tools and follow a documented review process for sensitive account actions.

## License administration

License records are read-only in the admin console. A plan must not be changed by editing browser data or trusting a client request. Provider events must be signature-verified server-side, idempotently processed and audited before changing entitlements.

## Operational checks

- Monitor GitHub Actions for Pages deployment failures.
- Monitor Supabase Auth, Database, Storage and Edge Function logs.
- Keep a tested backup/restore plan.
- Review open reports regularly.
- Review moderator access periodically.
- Rotate backend secrets if exposure is suspected.
