-- Poke limit (ADR 0013): only the server may add pokes, at most 200 per visitor per hour.
-- Run once in the Supabase dashboard AFTER 20261127_pokes.sql: SQL Editor -> New query ->
-- paste -> Run. Safe to re-run. Existing totals are kept.
--
-- Why: the publishable key is public (it ships in every browser), so anyone could call the old
-- add_pokes(n) directly and skip any limit the website set. Now the website's server calls
-- add_pokes(n, visitor) with the SECRET key, and the database enforces the limit.

-- The old, public way in is closed.
drop function if exists public.add_pokes(int);

-- Who poked how much this hour. `visitor` is a SHA-256 hash made by the server from the
-- visitor's IP and the hour, never the IP itself. Rows older than the previous hour are
-- deleted on every write, so the log holds at most about two hours.
create table if not exists public.poke_hits (
  visitor text not null check (visitor ~ '^[0-9a-f]{64}$'),
  hour text not null,              -- 'YYYY-MM-DDTHH' in Asia/Manila
  count int not null default 0 check (count >= 0),
  primary key (visitor, hour)
);

alter table public.poke_hits enable row level security;
-- No policies and no grants: visitors can neither read nor write it.
revoke all on public.poke_hits from anon, authenticated;

create or replace function public.add_pokes(n int, visitor text)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  cap constant int := 200;
  local timestamp := now() at time zone 'Asia/Manila';
  m text := to_char(local, 'YYYY-MM');
  h text := to_char(local, 'YYYY-MM-DD"T"HH24');
  used int;
  take int;
  total bigint;
begin
  if n is null or n < 1 or n > 50 then
    raise exception 'add_pokes: n must be between 1 and 50';
  end if;
  if visitor is null or visitor !~ '^[0-9a-f]{64}$' then
    raise exception 'add_pokes: visitor must be a 64-character hex hash';
  end if;

  delete from poke_hits where hour < to_char(local - interval '1 hour', 'YYYY-MM-DD"T"HH24');

  -- Lock this visitor's row for the hour so two batches at once can't both slip under the cap.
  insert into poke_hits (visitor, hour, count) values (add_pokes.visitor, h, 0)
  on conflict on constraint poke_hits_pkey do nothing;
  select count into used from poke_hits where poke_hits.visitor = add_pokes.visitor and hour = h for update;

  take := least(n, cap - used);
  if take > 0 then
    update poke_hits set count = count + take where poke_hits.visitor = add_pokes.visitor and hour = h;
    insert into pokes (month, count) values (m, take)
    on conflict (month) do update set count = pokes.count + excluded.count
    returning count into total;
  else
    take := 0;
    select coalesce((select count from pokes where month = m), 0) into total;
  end if;

  return json_build_object('total', total, 'added', take);
end;
$$;

revoke all on function public.add_pokes(int, text) from public, anon, authenticated;
grant execute on function public.add_pokes(int, text) to service_role;
