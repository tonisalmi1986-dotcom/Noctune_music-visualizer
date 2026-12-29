-- NOCTUNE platform starter schema
-- Applied schema snapshot for the connected NOCTUNE Supabase project. Do not re-run on the existing project.
-- RLS is enabled on every exposed table. Never place service_role keys in client code.

create extension if not exists pgcrypto;
create schema if not exists private;
revoke all on schema private from public;
grant usage on schema private to postgres, service_role;

create type public.project_visibility as enum ('public','unlisted','private');
create type public.project_status as enum ('draft','pending_review','published','rejected','archived');
create type public.report_status as enum ('open','reviewing','resolved','dismissed');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique check (username is null or username ~ '^[a-zA-Z0-9_]{3,24}$'),
  display_name text check (display_name is null or char_length(display_name) <= 60),
  bio text check (bio is null or char_length(bio) <= 500),
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  title text not null check (char_length(title) between 3 and 100),
  slug text not null unique,
  summary text not null check (char_length(summary) between 10 and 280),
  description text check (description is null or char_length(description) <= 10000),
  category text not null default 'visualizer' check (category in ('visualizer','artwork','template','tutorial','experiment','other')),
  cover_url text,
  project_url text,
  visibility public.project_visibility not null default 'public',
  status public.project_status not null default 'draft',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  published_at timestamptz
);
create index projects_public_feed_idx on public.projects (published_at desc) where status='published' and visibility='public';

create table public.project_likes (
  project_id uuid not null references public.projects(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key(project_id,user_id)
);

create table public.project_reports (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  reason text not null check (reason in ('spam','copyright','harassment','unsafe','other')),
  details text check (details is null or char_length(details) <= 2000),
  status public.report_status not null default 'open',
  created_at timestamptz not null default now(),
  unique(project_id,reporter_id)
);

create table public.licenses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  plan text not null check (plan in ('free','supporter','pro')),
  status text not null check (status in ('active','pending','expired','revoked')),
  provider text,
  provider_customer_id text,
  provider_subscription_id text,
  starts_at timestamptz,
  ends_at timestamptz,
  created_at timestamptz not null default now()
);
create index licenses_user_idx on public.licenses(user_id,created_at desc);

-- Profile creation from Supabase Auth. Keep user-editable fields limited.
create or replace function private.handle_new_user()
returns trigger language plpgsql security definer set search_path = ''
as $$
begin
  insert into public.profiles(id, display_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'display_name','Creator'));
  return new;
end;
$$;
revoke all on function private.handle_new_user() from public, anon, authenticated;
create trigger on_auth_user_created after insert on auth.users
for each row execute procedure private.handle_new_user();

alter table public.profiles enable row level security;
alter table public.projects enable row level security;
alter table public.project_likes enable row level security;
alter table public.project_reports enable row level security;
alter table public.licenses enable row level security;

-- Profiles: public profile fields are readable; only owner may update their profile.
create policy "Public profiles readable" on public.profiles for select using (true);
create policy "Owners update own profile" on public.profiles for update using (auth.uid()=id) with check (auth.uid()=id);

-- Projects: published public content is visible; owners manage their own drafts/submissions.
create policy "Published public projects readable" on public.projects for select
using ((status='published' and visibility='public') or owner_id=auth.uid());
create policy "Owners create projects" on public.projects for insert
with check (owner_id=auth.uid() and status in ('draft','pending_review'));
create policy "Owners update own projects" on public.projects for update
using (owner_id=auth.uid()) with check (owner_id=auth.uid() and status in ('draft','pending_review','archived'));
create policy "Owners delete own projects" on public.projects for delete using (owner_id=auth.uid());

-- Likes are user-scoped; only public published projects may be liked (enforced in app/server too).
create policy "Likes readable" on public.project_likes for select using (true);
create policy "Users add own likes" on public.project_likes for insert with check (user_id=auth.uid());
create policy "Users remove own likes" on public.project_likes for delete using (user_id=auth.uid());

-- Reports are private to reporter. Moderation staff should use a trusted server-side role, not client claims.
create policy "Reporter creates own report" on public.project_reports for insert with check (reporter_id=auth.uid());
create policy "Reporter reads own reports" on public.project_reports for select using (reporter_id=auth.uid());

-- License records are read-only to the account owner. Writes are reserved for trusted backend/webhooks.
create policy "Users read own licenses" on public.licenses for select using (user_id=auth.uid());

-- IMPORTANT follow-up hardening:
-- 1) Add server-only admin/moderator role management before enabling moderation UI.
-- 2) Add storage buckets with object ownership policies for project covers.
-- 3) Add rate limits, abuse controls, report review workflow and content guidelines.
-- 4) Implement billing changes only via verified payment-provider webhooks/Edge Functions.
-- 5) Never trust plan/status fields sent by a browser.


-- Explicit Data API grants. RLS remains the row-level authorization boundary.
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.projects, public.project_likes to anon;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.projects to authenticated;
grant select, insert, delete on public.project_likes to authenticated;
grant select, insert on public.project_reports to authenticated;
grant select on public.licenses to authenticated;
