-- NOCTUNE workspace + admin foundation
-- Applied to the connected project aqmoeuslgmuerrnkaail on 2026-12-29.
-- This is a reference snapshot, not a command to rerun blindly.
-- Adds per-user cloud tasks, activity, a private administrator roster,
-- moderator read access to pending submissions and a secure project review RPC.

create table if not exists public.workspace_tasks (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  project_id uuid references public.projects(id) on delete set null,
  title text not null check (char_length(title) between 1 and 160),
  is_done boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.workspace_tasks enable row level security;
create index if not exists workspace_tasks_project_id_idx on public.workspace_tasks(project_id);\ncreate policy workspace_tasks_owner_select on public.workspace_tasks for select to authenticated using ((select auth.uid())=owner_id);
create policy workspace_tasks_owner_insert on public.workspace_tasks for insert to authenticated with check ((select auth.uid())=owner_id and (project_id is null or exists(select 1 from public.projects p where p.id=project_id and p.owner_id=(select auth.uid()))));
create policy workspace_tasks_owner_update on public.workspace_tasks for update to authenticated using ((select auth.uid())=owner_id) with check ((select auth.uid())=owner_id and (project_id is null or exists(select 1 from public.projects p where p.id=project_id and p.owner_id=(select auth.uid()))));
create policy workspace_tasks_owner_delete on public.workspace_tasks for delete to authenticated using ((select auth.uid())=owner_id);
grant select,insert,update,delete on public.workspace_tasks to authenticated;

create table if not exists public.workspace_activity (
  id bigint generated always as identity primary key,
  owner_id uuid not null references auth.users(id) on delete cascade,
  event_type text not null check (char_length(event_type) between 1 and 40),
  message text not null check (char_length(message) between 1 and 240),
  created_at timestamptz not null default now()
);
alter table public.workspace_activity enable row level security;
create policy workspace_activity_owner_select on public.workspace_activity for select to authenticated using ((select auth.uid())=owner_id);
create policy workspace_activity_owner_insert on public.workspace_activity for insert to authenticated with check ((select auth.uid())=owner_id);
grant select,insert on public.workspace_activity to authenticated;

create table if not exists public.platform_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.platform_admins enable row level security;
revoke all on public.platform_admins from public,anon,authenticated;
grant all on public.platform_admins to service_role;

create or replace function public.noctune_is_moderator()
returns boolean language sql stable security definer set search_path=''
as $$
 select auth.uid() is not null and (
   exists(select 1 from public.community_moderators m where m.user_id=auth.uid())
   or exists(select 1 from public.platform_admins a where a.user_id=auth.uid())
 );
$$;
revoke all on function public.noctune_is_moderator() from public,anon;
grant execute on function public.noctune_is_moderator() to authenticated,service_role;

create policy posts_moderator_read_all on public.community_posts for select to authenticated using (public.noctune_is_moderator());
create policy projects_moderator_read_pending on public.projects for select to authenticated using (status='pending_review' and public.noctune_is_moderator());

create or replace function public.noctune_moderate_project(target_project_id uuid, moderation_action text)
returns void language plpgsql security definer set search_path=''
as $$
begin
 if auth.uid() is null or not public.noctune_is_moderator() then raise exception 'Moderator access required' using errcode='42501'; end if;
 if moderation_action='approve' then
   update public.projects set status='published',published_at=now(),updated_at=now() where id=target_project_id and status='pending_review';
 elsif moderation_action='reject' then
   update public.projects set status='rejected',updated_at=now() where id=target_project_id and status='pending_review';
 elsif moderation_action='archive' then
   update public.projects set status='archived',updated_at=now() where id=target_project_id;
 else raise exception 'Invalid moderation action';
 end if;
 if not found then raise exception 'Project not found or not awaiting this action'; end if;
end;
$$;
revoke all on function public.noctune_moderate_project(uuid,text) from public,anon;
grant execute on function public.noctune_moderate_project(uuid,text) to authenticated,service_role;
\n-- Trigger-only functions should not be callable through the public Data API.\nrevoke all on function public.noctune_handle_new_user() from public, anon, authenticated;\nrevoke all on function public.noctune_post_counts() from public, anon, authenticated;\n