# 0021 — Gear and Collabs are removed; Links shows the networks' real logos

**Status:** active (built 2026-12-01 on branch `round-3-homepage`) · **Date:** 2026-12-01 · amends 0008 (Gear and Collabs pages) · decided by Jerwin

## Context

Gear showed six "Gear slot · Coming soon" placeholders and no real items. Collabs was one
heading and a "Send me a message" button, which the Services form and the Contact button already
cover. Links used a generic "@" icon for Facebook, Instagram and X, while the homepage socials use
the real logos.

## Decision

- **Gear removed** (page, `pages.ts`, `Pages2.tsx`, `GearImage.tsx`, styles). Old /gear links go
  to the homepage with a temporary (307) redirect, so the page can return with real gear.
- **Collabs removed.** Old /collabs links go to /services with a permanent (308) redirect, like
  /consulting: Services is now the one place to start a project.
- **Links:** GitHub, Facebook, Instagram and X show their own logos on the homepage's black round
  button.

## Consequences

- The sidebar's "More" group is Experience, Stack, Certifications, Links, Resources.
- Checked by `src/lib/shell/pages-trim.test.ts`; the Collabs and Gear-slot tests were removed with
  their pages.
