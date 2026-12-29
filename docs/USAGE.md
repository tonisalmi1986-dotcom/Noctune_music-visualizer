# NOCTUNE usage guide

## Accounts

Open **Sign in** or **Create account** from the NOCTUNE website. Use an email address you can access and a unique password. If email confirmation is enabled, follow the confirmation link before signing in. Use **Forgot password?** to request a reset link.

## Command Centre

Open **Command Centre** after signing in.

- **Overview:** project counts, task progress and recent account activity.
- **Projects:** create and delete your own workspace projects.
- **Tasks:** add tasks, associate them with a project and mark them complete.
- **Releases:** review the product roadmap and release quality gates.
- **Activity log:** review recent changes in your workspace.
- **Settings:** change the local display name and accent colour.

Projects, tasks and activity are saved to Supabase and protected by Row Level Security. The current UI uses the signed-in user's session; the database checks ownership independently.

## Publish a community project

1. Sign in.
2. Open the Community page and choose **Publish a project**.
3. Enter a title, summary, category and description.
4. Confirm that you have permission to share the content.
5. Submit for review.

Submissions start as `pending_review`. They are not public until a moderator approves them. A published project can be reported if it violates community rules.

## Community standards

Share work you created or have permission to share. Do not upload private information, impersonation, harassment, spam, malware, or material that violates another person's rights. Moderators can hide, restore or remove community posts and approve or reject project submissions.

## Licenses

The account page can display entitlements already recorded for your account. Free, Supporter and Pro are product tiers, not payment buttons in this release. No checkout is enabled until a provider and verified webhook are configured.

## Troubleshooting

- **Sign-in loops:** check Supabase Site URL and Redirect URLs, then try the login page again.
- **Email link opens the wrong place:** add the exact deployed confirmation and recovery URLs to Supabase Auth Redirect URLs.
- **Command Centre shows no projects:** make sure you are signed in to the correct account. Projects are private to their owner until published.
- **Cannot submit or edit:** check the browser console for the Supabase error and confirm that the user's session is still valid.
- **Community page is empty:** no approved submissions may exist yet. Demo cards are clearly labelled as examples.
- **Admin page says access required:** the account must be listed in `community_moderators` or `platform_admins`; the first platform admin is bootstrapped manually as described in the installation guide.
