# 0029 — Scroll reveal on every page

Status: active (amends 0008)

## Decision

Things below the fold reveal once as they scroll into view (`ScrollReveal.tsx`, mounted in the shell):

- **Rise and fade** for text, rows and cards (section heads, rows, work cards, link cards, about cards,
  timeline jobs, service and certification groups).
- **Dither dissolve** for pictures and covers: four stepped 4×4 Bayer masks (1/4, 2/4, 3/4, whole), the
  same grain as the rest of the site.

Safety:
- IntersectionObserver, no library. Each element animates once, with up to five 70 ms staggers.
- Only what is below the fold is touched, so nothing on screen flickers.
- Hiding rules sit under `html.rv`, which only the component adds: with no JavaScript, everything shows.
- State is kept in `data-rv` attributes, so React re-rendering an element cannot reset it.
- Nothing happens for reduced motion (system or the Display panel); sideways rails and folded content
  are skipped.

## Why

Jerwin approved it for any page, in both styles, from a preview.

## Cost

New elements are found with a MutationObserver on the column, a small per-frame scan only when the DOM
changes.
