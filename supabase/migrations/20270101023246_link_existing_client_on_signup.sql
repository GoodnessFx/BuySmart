-- Link a self-registered Auth user to a client record created by management.
-- This prevents duplicate client folders when an admin creates the folder first.

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  next_code text;
begin
  insert into public.user_roles (user_id, role)
  values (new.id, 'client')
  on conflict (user_id) do nothing;

  update public.clients
  set auth_user_id = new.id,
      name = coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), name),
      phone = coalesce(nullif(new.raw_user_meta_data ->> 'phone', ''), phone),
      updated_at = now()
  where lower(email) = lower(new.email)
    and auth_user_id is null;

  if not found then
    next_code := 'BSP-CL-' || lpad((floor(random() * 9000) + 1000)::int::text, 4, '0');
    insert into public.clients (auth_user_id, name, email, phone, client_code)
    values (
      new.id,
      coalesce(nullif(new.raw_user_meta_data ->> 'name', ''), split_part(new.email, '@', 1)),
      lower(new.email),
      coalesce(new.raw_user_meta_data ->> 'phone', ''),
      next_code
    );
  end if;

  return new;
end;
$$;

revoke all on function public.handle_new_user() from public;
grant execute on function public.handle_new_user() to postgres;
