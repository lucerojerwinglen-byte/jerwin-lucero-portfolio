# 0010 — Round 1: plain page loads, fewer features, plainer names

**Status:** active · **Date:** 2026-11-28 · amends 0007 (Ask pill, FAQ) and 0008 (page motion, sidebar pages) · decided by Jerwin · ticket #26

## Context

With the Mar Wie Ang baseline (0008) and Mayon (0009) built, Jerwin started rolling his own
improvements on top. His first round removed things that felt off or that he doesn't offer, and
renamed pages to plainer words.

## Decision

- **Page loads are plain.** The full-screen pixel dissolve (`PageDither`) and the column's staggered
  rise-in played on every page change and "seemed off". Both are gone; a page simply appears. The
  dither dissolve stays for one thing only: switching between light and dark (`src/lib/shell/theme.ts`).
- **Removed:** the first-visit Tour, the Ask palette with its Alt+K / Ctrl+K shortcut and floating
  pill (0007), the FAQ (0007), and the Webinars and Shop pages (0008). The site search index existed
  only for Ask, so it went too. The Alt+J typing test stays.
- **Renamed:** Consulting is **Services** at `/services`; Writing is **Blog**.
- **Collabs** is a real page with his approved pitch ("Your idea + my keyboard = something fun.")
  and a button that opens Contact, replacing the generic coming-soon route.
- **No time zone** appears in visible text ("UTC+8", "GMT+8" removed, including the résumé's
  location line; PDF regenerated as Rev. 7).
- The sidebar no longer links to `/resume`. Retiring the page itself is #27.

## Consequences

- Alt+J is now undiscoverable: the Tour was the only place that mentioned it.
- Tests that guarded the removed features were deleted with them; tests whose subject only
  shrank (reduced-motion selectors, number of placeholder lists) were narrowed to match.
