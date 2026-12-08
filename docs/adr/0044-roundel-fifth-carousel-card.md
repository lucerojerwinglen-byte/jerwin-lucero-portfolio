# 0044 — Roundel joins Selected work and the carousel as a fifth card

Status: active (amends 0015, 0016: the carousel had four cards); its public-link parts are amended by 0045

## Decision
Picked by Jerwin, 2026-12-05.

1. **Roundel** (his Windows radial Alt+Tab, public at `github.com/lucerojerwinglen-byte/roundel`) is a
   Selected project. Its live link is the GitHub Release `v1.0.0` (the installer download), its code link the
   repo, so it reads "Live".
2. **Fifth carousel card**, after CPT Tools. `Carousel` already handles any count: two cards share the hidden
   "back" slot and there are five dots.
3. **Pictures.** The app's own icon on its navy `#1f2937` (carousel, /projects row, project sheet), like
   Lovewin and Tambi; a dithered eight-slice ring for the /links tiles (`scripts/make-art.mjs`). No screenshots
   yet: the app ignores simulated keys, so only Jerwin can capture the open wheel. Add them as a gallery later.
4. **Skills.** C# and .NET (Languages plate) and WPF (Interface plate, generic monitor icon) on /stack, and on
   the résumé's Programming line as "C# / .NET 8 (WPF)".

## Why
He wants the portfolio and CV to show a native desktop app next to the web apps, and only things the public
can open: the repo was made public and the release published first.

## Consequences
- Numbers in the copy (241 tests, 4 ms, 0.01% idle CPU) come from the Roundel repo on 2026-12-05; restate them
  if they change there.
- `roundel.test.ts` guards the entry, card, cover, skills and bullet.
