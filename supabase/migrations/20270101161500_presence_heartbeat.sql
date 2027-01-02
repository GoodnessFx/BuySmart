-- Presence heartbeats keep working anonymously without exposing visitor rows.
-- Upsert (insert ... on conflict do update) needs to see the conflicting row, which a
-- staff-only SELECT policy blocks. Replace the table-level update with a narrow
-- SECURITY DEFINER heartbeat function that only touches presence columns.

drop policy if exists site_presence_public_update on public.site_presence;
drop policy if exists site_presence_public_insert on public.site_presence;
revoke insert, update on public.site_presence from anon, authenticated;
revoke select on public.site_presence from anon;

create or replace function public.touch_site_presence(
  presence_id text,
  presence_visitor_id text,
  presence_path text,
  presence_title text,
  presence_device text,
  presence_country text,
  presence_city text,
  presence_role text,
  presence_name text
)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.site_presence (
    id, visitor_id, path, title, device, country, city, signed_in_role, signed_in_name, last_seen, started_at
  )
  values (
    presence_id, presence_visitor_id, presence_path, presence_title, presence_device,
    presence_country, presence_city, presence_role, presence_name, now(), now()
  )
  on conflict (id) do update set
    visitor_id = excluded.visitor_id,
    path = excluded.path,
    title = excluded.title,
    device = excluded.device,
    country = excluded.country,
    city = excluded.city,
    signed_in_role = excluded.signed_in_role,
    signed_in_name = excluded.signed_in_name,
    last_seen = now();
$$;

grant execute on function public.touch_site_presence(text, text, text, text, text, text, text, text, text) to anon, authenticated;
