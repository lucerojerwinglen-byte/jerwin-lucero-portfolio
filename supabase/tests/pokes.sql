-- Behaviour test for supabase/migrations/20261127_pokes.sql, run as Supabase's `anon` role.
-- Usage (any Postgres 15+): create roles anon/authenticated, run the migration, then this file.
-- Every check raises an exception on failure, so psql -v ON_ERROR_STOP=1 exits non-zero.
\set ON_ERROR_STOP 1
set role anon;

-- 1. Adding works and returns the running total for this Manila month.
do $$ begin
  if public.add_pokes(3) <> 3 then raise exception 'FAIL first batch should total 3'; end if;
  if public.add_pokes(50) <> 53 then raise exception 'FAIL second batch should total 53'; end if;
  raise notice 'PASS add_pokes accumulates (3 + 50 = 53)';
end $$;

-- 2. Anyone can read the total, keyed by the Manila month.
do $$ declare c bigint; begin
  select count into c from public.pokes where month = to_char(now() at time zone 'Asia/Manila', 'YYYY-MM');
  if c is distinct from 53 then raise exception 'FAIL anon read %', c; end if;
  raise notice 'PASS anon can read this month''s total (53)';
end $$;

-- 3. Out-of-range batches are refused.
do $$ declare n int; begin
  foreach n in array array[0, 51, -1] loop
    begin
      perform public.add_pokes(n);
      raise exception 'FAIL add_pokes(%) was accepted', n;
    exception when raise_exception then
      if sqlerrm like 'FAIL%' then raise; end if;
    end;
  end loop;
  raise notice 'PASS batches outside 1-50 are refused';
end $$;

-- 4. No direct writes: insert, update and delete are all blocked for anon.
do $$ begin
  begin insert into public.pokes values ('2099-01', 999); raise exception 'FAIL anon insert allowed';
  exception when insufficient_privilege then null; end;
  begin update public.pokes set count = 999999; raise exception 'FAIL anon update allowed';
  exception when insufficient_privilege then null; end;
  begin delete from public.pokes; raise exception 'FAIL anon delete allowed';
  exception when insufficient_privilege then null; end;
  raise notice 'PASS anon cannot insert, update or delete directly';
end $$;

reset role;
do $$ begin
  if (select count from public.pokes limit 1) <> 53 then raise exception 'FAIL total changed by blocked writes'; end if;
  raise notice 'PASS total still 53 after the blocked writes';
end $$;
