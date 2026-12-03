# 0037 — A still Mayon, drifting clouds, stars at night

Status: active (amends 0009, retires 0032)

## Decision

The background is three layers, none of them redrawn on a loop:

1. **Mayon**, painted once on a canvas at 3px cells (`src/lib/shell/cone.ts`): summit ~86% across and 38% down
   (68% / 60% under 900px wide), half-width = 2.2 · depth · q^1.35 plus a rounded ~10-cell crater rim (low, wide, blunt: he asked for it less pointed, 2026-12-03), fixed gullies, pale ash cap,
   shaded left face, lit right face, short dithered plume trailing left. Greys only. Repainted only on resize
   or a theme change.
2. **Clouds**: the existing `clouds.ts` generator, three tiers in 55vh, each slid by one Web Animation
   (`translateX`, run by the browser off the main thread). Dark mode inverts them in CSS (`filter: invert(1)`).
3. **Stars** at night only: 3px soft-white (#d8d8de) dots as CSS box-shadows, one layer twinkling.
   The one red accent stays Spider-Man only.

Removed: `mayon.ts` (the animated renderer, moon, sea), `mayon.worker.ts`, `sky-painter.ts` and its test.
Kept from 0009: the reading-column veil and the daylight band, so text contrast is unchanged (tested against
the darkest cone shade).

## Why

The animated sky cost ~30% of main-thread time at idle (ADR 0032 moved it to a worker). A still picture plus
compositor-driven drift costs ~nothing, so the worker, the OffscreenCanvas fallback and the frame timer are no
longer needed. Jerwin approved this look from a private preview on 2026-12-03.

## Cost

The drifting clouds are the Mar Wie Ang site's signature look, built from our own generator; he accepted that.
The moon, crater ember and the sea-of-cloud scene from 0009 are gone. Under Reduce motion (system or the site's
setting) or in a hidden tab the clouds pause and the star twinkle stops.
