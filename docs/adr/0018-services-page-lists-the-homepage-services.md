# 0018 — The Services page lists the homepage's seven services, with no prices

**Status:** active (built 2026-12-01 on branch `round-3-homepage`) · **Date:** 2026-12-01 · amends 0008 (Services placeholder slots) · decided by Jerwin from a private clickable preview (https://claude.ai/artifact/ER6Xm26CCmBYqKfhTWNCm8)

## Context

/services still showed four "Service slot · Coming soon" placeholders, waiting for real items with
prices, while the homepage (ADR 0016, 0017) already lists seven approved services. Visitors who
clicked through from the homepage found nothing.

## Decision

- /services shows the same seven services as the homepage (`offerings` in home.ts, wording he
  approved 2026-11-29) as the homepage's pixel cards, two per row, all at once; pointing at a
  card plays its drawing. Then the existing inquiry form.
- **No prices** anywhere: no price line under the heading and no tag on the cards (his calls).
- **Minimal:** the preview also offered proof links per service, a "How it works" strip and a
  short FAQ, and a rows layout; he tried them and chose "just minimal".

## Consequences

- The old empty `services` list, its `Service` type, the service slot art (`ServiceArt.tsx`) and
  their CSS are gone. Gear keeps the placeholder-slot rule.
- Checked by `src/lib/shell/services-page.test.ts`.
