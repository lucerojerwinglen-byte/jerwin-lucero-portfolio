# 0014 — Cleanup: blog posts join the shell, the link preview is a fixed Mayon image, /consulting redirects

**Status:** active · **Date:** 2026-11-28 · amends 0012 (posts were outside the shell) and 0010 (Consulting → Services) · decided by Jerwin from a private preview of real renders

## Context

After round 2, a cleanup list: the link-preview image still drew the retired résumé sheet, blog
posts still opened on the old paper look (outside the shell, by ADR 0012), and old /consulting and
/shop links answered 404. Jerwin picked from rendered options, not sketches.

## Decision

- **Blog posts open inside the shared shell** (pick A of: inside the frame / reading view with the
  sidebar folded / paper). `src/app/(shell)/blog/[slug]/page.tsx` uses `PageShell` with a `meta`
  line (date and tags) and Back to /blog. Post text uses `.post-prose`; `.post-body` stays the blog
  list row's class (reusing it moved every row up 48px, caught in review).
- **The link preview is "Mayon at night"** (pick A of: Mayon / plain card / homepage screenshot):
  a fixed `src/app/opengraph-image.png` (1200x630) with alt text, built from the live sky by
  `scripts/og-image.ts` with the wording from `site.ts`. A fixed file over drawing per request:
  free and identical everywhere; the cost is rerunning the script after a name or role change.
- **/consulting → /services, permanent (308)**, so search results move with the rename; browsers
  cache it for good, so /consulting can't return as its own page. **/shop stays a 404** (deleted,
  not moved).

## Consequences

- The résumé-sheet image code (`opengraph-image.tsx`, `RoleLine`) and most of `document.css` are
  gone; `document.css` keeps only base tokens and the controls still in use.
- `src/lib/shell/cleanup.test.ts` guards all of this, including no unused classes in the stylesheets.
