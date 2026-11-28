-- Behaviour test for supabase/migrations/20261128_poke_limit.sql.
-- Order (any Postgres 15+, roles anon / authenticated / service_role created):
--   20261127_pokes.sql -> tests/pokes.sql -> 20261128_poke_limit.sql -> this file.
-- So it starts from the old test's total of 53, as the real project starts from real pokes.
-- Every check raises an exception on failure, so psql -v ON_ERROR_STOP=1 exits non-zero.
\set ON_ERROR_STOP 1

-- 1. The public key can no longer add pokes, through either the old or the new function.
set role anon;
do $$ begin
  begin perform public.add_pokes(5); raise exception 'FAIL anon still has add_pokes(n)';
  exception when undefined_function or insufficient_privilege then null; end;
  begin perform public.add_pokes(5, repeat('a', 64)); raise exception 'FAIL anon can call add_pokes(n, visitor)';
  exception when insufficient_privilege then null; end;
  raise notice 'PASS anon cannot add pokes';
end $$;

-- 2. Anyone can still read the total, and the old total survived the upgrade.
do $$ begin
  if (select count from public.pokes where month = to_char(now() at time zone 'Asia/Manila', 'YYYY-MM')) <> 53
    then raise exception 'FAIL total did not survive the upgrade'; end if;
  begin perform * from public.poke_hits; raise exception 'FAIL anon can read poke_hits';
  exception when insufficient_privilege then null; end;
  raise notice 'PASS anon reads the total (53) but not the visitor log';
end $$;
reset role;

-- 3. The server (service_role) adds pokes and gets the total and how many were taken.
set role service_role;
do $$ declare r json; a text := repeat('a', 64); begin
  r := public.add_pokes(50, a);
  if (r->>'total')::bigint <> 103 or (r->>'added')::int <> 50 then raise exception 'FAIL first batch %', r; end if;
  raise notice 'PASS server adds a batch (53 + 50 = 103)';
end $$;

-- 4. 200 per visitor per hour: 50 + 50 + 50 + 50 fill it, the 5th batch adds 0,
--    and a batch that crosses the line is cut down to what is left.
do $$ declare r json; a text := repeat('a', 64); b text := repeat('b', 64); begin
  perform public.add_pokes(50, a); perform public.add_pokes(50, a); r := public.add_pokes(50, a);
  if (r->>'total')::bigint <> 253 then raise exception 'FAIL 200 pokes should total 253, got %', r; end if;
  r := public.add_pokes(50, a);
  if (r->>'added')::int <> 0 or (r->>'total')::bigint <> 253 then raise exception 'FAIL limit not enforced %', r; end if;
  perform public.add_pokes(45, b);
  r := public.add_pokes(50, b);
  if (r->>'added')::int <> 50 then raise exception 'FAIL b should fit 95 %', r; end if;
  r := public.add_pokes(50, b);
  if (r->>'added')::int <> 50 then raise exception 'FAIL b should fit 145 %', r; end if;
  r := public.add_pokes(50, b);
  if (r->>'added')::int <> 50 then raise exception 'FAIL b should fit 195 %', r; end if;
  r := public.add_pokes(50, b);
  if (r->>'added')::int <> 5 then raise exception 'FAIL b crossing the cap should add 5, got %', r; end if;
  raise notice 'PASS 200 per visitor per hour; one visitor''s limit does not block another';
end $$;

-- 5. Bad input is refused: batch outside 1-50, a visitor that is not a 64-character hash.
do $$ declare n int; v text; begin
  foreach n in array array[0, 51, -1] loop
    begin perform public.add_pokes(n, repeat('c', 64)); raise exception 'FAIL add_pokes(%) accepted', n;
    exception when raise_exception then if sqlerrm like 'FAIL%' then raise; end if; end;
  end loop;
  foreach v in array array['', 'short', repeat('z', 64), repeat('a', 65)] loop
    begin perform public.add_pokes(1, v); raise exception 'FAIL visitor "%" accepted', v;
    exception when raise_exception then if sqlerrm like 'FAIL%' then raise; end if; end;
  end loop;
  begin perform public.add_pokes(1, null); raise exception 'FAIL null visitor accepted';
  exception when raise_exception then if sqlerrm like 'FAIL%' then raise; end if; end;
  raise notice 'PASS bad batches and bad visitor ids are refused';
end $$;
reset role;

-- 6. The visitor log keeps only this hour and the last: older rows go on the next write.
insert into public.poke_hits (visitor, hour, count) values (repeat('d', 64), '2000-01-01T00', 7);
set role service_role;
do $$ begin perform public.add_pokes(1, repeat('e', 64)); end $$;
reset role;
do $$ begin
  if exists (select 1 from public.poke_hits where hour = '2000-01-01T00') then raise exception 'FAIL old visitor rows kept'; end if;
  raise notice 'PASS visitor rows older than an hour are deleted';
end $$;
