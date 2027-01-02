-- BuySmart site analytics: online presence + page-view history for the admin analytics desk.
-- Safe to paste into the Supabase SQL Editor and run more than once.

create table if not exists public.analytics_events (
  id uuid primary key default gen_random_uuid(),
  visitor_id text not null,
  session_id text not null,
  path text not null,
  title text,
  referrer text,
  device text not null default 'Desktop',
  browser text,
  country text,
  city text,
  view_duration_seconds integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists analytics_events_created_at_idx on public.analytics_events(created_at desc);
create index if not exists analytics_events_path_idx on public.analytics_events(path);
create index if not exists analytics_events_visitor_id_idx on public.analytics_events(visitor_id);

alter table public.analytics_events enable row level security;
grant select, insert on public.analytics_events to anon, authenticated;

drop policy if exists analytics_events_public_insert on public.analytics_events;
create policy analytics_events_public_insert on public.analytics_events
  for insert to anon, authenticated
  with check (length(visitor_id) between 8 and 80 and length(session_id) between 8 and 80 and length(path) between 1 and 300);

drop policy if exists analytics_events_staff_read on public.analytics_events;
create policy analytics_events_staff_read on public.analytics_events
  for select to authenticated
  using (private.is_staff_member());

-- Online-now presence. One row per device/session, kept fresh every few seconds while the tab is visible.
create table if not exists public.site_presence (
  id text primary key,
  visitor_id text not null,
  path text,
  title text,
  device text,
  country text,
  city text,
  signed_in_role text,
  signed_in_name text,
  last_seen timestamptz not null default now(),
  started_at timestamptz not null default now()
);

create index if not exists site_presence_last_seen_idx on public.site_presence(last_seen desc);

alter table public.site_presence enable row level security;
grant select, insert, update on public.site_presence to anon, authenticated;

drop policy if exists site_presence_public_upsert on public.site_presence;
create policy site_presence_public_insert on public.site_presence
  for insert to anon, authenticated
  with check (length(id) between 8 and 80);

drop policy if exists site_presence_public_update on public.site_presence;
create policy site_presence_public_update on public.site_presence
  for update to anon, authenticated
  using (true)
  with check (length(id) between 8 and 80);

drop policy if exists site_presence_staff_read on public.site_presence;
create policy site_presence_staff_read on public.site_presence
  for select to authenticated
  using (private.is_staff_member());

-- Realtime publication for the presence table (events are polled by the admin desk instead).
do $$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (
       select 1 from pg_publication_tables
       where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'site_presence'
     ) then
    alter publication supabase_realtime add table public.site_presence;
  end if;
end $$;

-- Housekeeping: forget presence rows older than 2 days and old raw page views after 180 days.
create or replace function public.prune_site_analytics()
returns void
language sql
security definer
set search_path = public
as $$
  delete from public.site_presence where last_seen < now() - interval '2 days';
  delete from public.analytics_events where created_at < now() - interval '180 days';
$$;

-- Atomic view-duration bump so multiple tabs/timers never overwrite each other.
create or replace function public.add_pageview_duration(target_id uuid, extra_seconds integer)
returns void
language sql
security definer
set search_path = public
as $$
  update public.analytics_events
  set view_duration_seconds = least(3600, view_duration_seconds + greatest(0, coalesce(extra_seconds, 0)))
  where id = target_id;
$$;

grant execute on function public.add_pageview_duration(uuid, integer) to anon, authenticated;