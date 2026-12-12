# 0047 — Roundel: live on the Microsoft Store

Status: active (amends 0045)

## Decision
Picked by Jerwin, 2026-12-12.

1. Roundel is **Live**: `liveUrl` is its Store page, `https://apps.microsoft.com/detail/9NBRHMJM38MC` (tracking
   parameters dropped). `comingSoon` is gone. The repo stays private, so still no Code link (0045 holds there).
2. The Store link gives it the usual "Open it" button and a tile under "Live apps" on /links. The carousel card
   keeps the app icon, like the other live apps.
3. Project sheet: a three-row case study (Problem / Built / Proof, wording approved by Jerwin) and all four Store
   screenshots from the Roundel repo (`docs/store/screenshots`), saved as JPEGs at full 1920×1080.
4. Test count updated 241 → 382 (counted by `dotnet test` on 2026-12-12) on the site, the résumé bullet and the
   reprinted public PDF; the bullet now ends "published free on the Microsoft Store".

## Why
The Store listing went live, so the card can link to something real.

## Consequences
- `roundel.test.ts` asserts the Store link, the case study, the four shots, the /links tile and the new bullet,
  and still fails if the private repo is linked anywhere.
- The test count is a snapshot; update it when Roundel's count moves a lot.
