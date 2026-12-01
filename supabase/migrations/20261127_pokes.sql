-- Poke counter (ADR 0008): one running total per month, in Manila time (UTC+8).
-- Run once in the Supabase dashboard: SQL Editor -> New query -> paste -> Run.
-- Safe to re-run.

create table if not exists public.pokes (
  month text primary key,          -- 'YYYY-MM' in Asia/Manila
  count bigint not null default 0 check (count >= 0)
);

alter table public.pokes enable row level security;

-- Permissions stated outright, so this doesn't depend on the project's default grants:
-- visitors may read; nobody writes directly (row-level security blocks it too).
grant select on public.pokes to anon, authenticated;
revoke insert, update, delete, truncate on public.pokes from anon, authenticated;

-- Anyone may read the totals.
drop policy if exists "pokes are public" on public.pokes;
create policy "pokes are public" on public.pokes for select using (true);

-- Nobody writes to the table directly (there is no insert/update policy). Writes go only
-- through add_pokes(), which adds 1-50 to the current month and returns the new total.
create or replace function public.add_pokes(n int)
returns bigint
language plpgsql
security definer
set search_path = public
as $$
declare
  m text := to_char(now() at time zone 'Asia/Manila', 'YYYY-MM');
  total bigint;
begin
  if n is null or n < 1 or n > 50 then
    raise exception 'add_pokes: n must be between 1 and 50';
  end if;
  insert into pokes (month, count) values (m, n)
  on conflict (month) do update set count = pokes.count + excluded.count
  returning count into total;
  return total;
end;
$$;

revoke all on function public.add_pokes(int) from public;
grant execute on function public.add_pokes(int) to anon, authenticated;
