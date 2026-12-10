# 0046 — Roundel: public privacy-policy page at /roundel/privacy

Status: active (amends 0045)

## Decision
Picked by Jerwin, 2026-12-10.

1. The Microsoft Store needs a public privacy-policy address and the Roundel repo is private, so the policy
   text is **copied in as content** (`src/content/data/roundel-privacy.ts`) and rendered at `/roundel/privacy`.
2. Plain page: the policy only, no new sections, **no contact email** (the policy points to the support
   contact on Roundel's Store page).
3. Source of the text: `docs/store/privacy-policy.md` in the Roundel repo. On 2026-12-10 it was only on the
   unmerged branch `ticket-69-privacy-and-reviewer-note` (PR #72), not on `main`.

## Why
A private repo cannot be linked from the Store listing; a page on this site can.

## Consequences
- Two copies of the policy now exist. When the Roundel repo's policy changes, update the content file and its
  "Last updated" date here too.
- `roundel-privacy.test.ts` asserts the page exists, says "does not collect personal information", and shows no email.
- The `%AppData%\WeaponWheel` folder named in the policy was checked against Roundel's code (`WheelController.cs`).
