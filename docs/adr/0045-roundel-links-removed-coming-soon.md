# 0045 — Roundel: public links removed, "Coming soon to the Microsoft Store"

Status: active (amends 0044)

## Decision
Picked by Jerwin, 2026-12-09.

1. The Roundel repo went **private** on 2026-12-09 and future versions are closed source, to be sold on the
   Microsoft Store. The repo link and the `v1.0.0` release link are removed from the site. 0044 said the repo
   was public; that is no longer true.
2. **The card stays.** It still sits fifth in the carousel with its icon, description and "Case study" link.
3. Its state is a new project field, `comingSoon` (the text "Coming soon to the Microsoft Store"). The badge
   reads **Coming soon** (orange dot, like Building), and the text shows as plain, unlinked text beside "Case study".
   No Store link exists yet; add it when the listing is live.
4. With no `liveUrl` or `repoUrl`, Roundel drops out of `/links` (Live apps and Code) by itself.

## Why
Visitors who followed either link saw GitHub's "Not Found". A card that points nowhere reads as broken; plain
text says what is true.

## Consequences
- `roundel.test.ts` now asserts no `github.com/…/roundel` link anywhere in `src/`, `/links` or the project data.
- Not changed here: the résumé PDF's Selected work line still prints the old repo address. It needs a reprint
  (see `resume-pdf-updates` in memory).
