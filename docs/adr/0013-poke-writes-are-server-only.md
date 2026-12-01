# 0013 — Poke writes are server-only, capped at 200 per visitor per hour

**Status:** active · **Date:** 2026-11-28 · amends 0008 (Poke) · decided by Jerwin · built in the cleanup-and-fixing session

## Context

ADR 0008 made Poke a site-wide monthly total in Supabase. The `add_pokes(n)` function was granted to
the public (`anon`) role, and the publishable key ships in every browser. So anyone could call
`add_pokes(50)` straight at Supabase, as often as they liked: 100 calls a second is 5,000 pokes a
second, and any limit in the website's own `/api/poke` route would be skipped. Separately, the
button swallowed failed saves: the screen kept counting pokes that never arrived.

## Decision

- **Only the server adds pokes.** `20261128_poke_limit.sql` drops `add_pokes(int)` and adds
  `add_pokes(n, visitor)`, executable only by `service_role`. `/api/poke` POST calls it with the
  secret key (`SUPABASE_SECRET_KEY`, server-only, `src/lib/supabase-server.ts`). Reading the total
  stays public.
- **200 pokes per visitor per Manila hour**, enforced in the database. A batch that crosses the line
  is cut to what is left; the route answers 429 with the real total.
- **Visitor = SHA-256 of the hour and the IP** (`src/lib/shell/poke-visitor.ts`), never the IP.
  Rows older than the previous hour are deleted on each write, so the log holds about two hours.
  No secret salt: only the site owner can read the table, and a fresh key per hour means rows
  cannot be linked across hours without guessing the IP.
- **The button tells the truth** (`shownAfterBatch`): on success or limit it shows the server's
  total; on failure the lost batch comes off the screen and a warning goes to the console; on a
  503 (writes unavailable, e.g. the secret key is missing) it switches to counting this browser's
  pokes, keeping the batch.

## Consequences

- One-time setup: run the SQL in the Supabase dashboard, and add `SUPABASE_SECRET_KEY` to
  `.env.local` and Vercel (type Secret). Without the key, writes answer 503 and the button counts
  locally, as before.
- Visitors behind one shared IP (an office, a school) share one 200-an-hour allowance.
- Tests: `supabase/tests/poke_limit.sql` (run after the old test by `bash scripts/test-sql.sh`
  on a throwaway local Postgres) and `src/lib/shell/cleanup.test.ts`.
