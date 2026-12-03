# 0009 — Mayon over a sea of clouds, behind every page

**Status:** active, amended by 0037 (the picture changed; the placement and readability rules stand) · **Date:** 2026-11-27 · amends 0008 (its background art) · decided by Jerwin

## Context

ADR 0008 copied the Mar Wie Ang look as a baseline, including its white dithered clouds at the
foot of the screen. Jerwin's plan was to roll his own improvements on top of that baseline, and
the first was chosen the same day after five preview rounds: Mayon, the volcano of his home
province (Albay), at night above a sea of clouds. His words on the final preview: "I like sea of
clouds. im good with it, let's proceed." The reference's clouds read as a copy; Mayon reads as his.

## Decision

The shell's background is one full-screen canvas (`src/components/shell/MayonSky.tsx`), drawn by
pure maths in `src/lib/shell/mayon.ts`, ported from the approved preview:

- A dithered cone (summit 70% across, 42% down) with a moonlit left flank, gullies, an ash cap,
  an ember inside the crater and Legazpi's lights at the foot; distant hills; a full moon, the
  Milky Way and stars at night; a plume drifting from the vent.
- The **sea of clouds** setting from the preview, fixed: three tiers of pixel cumulus drifting at
  their own speeds, the farthest as checker-only haze, and solid cloud closing over the bottom.
- 8x8 Bayer dithering at 4px cells, about 14 frames a second; one frame only under Reduce motion
  (system or the site's own setting); paused in hidden tabs; repaints on theme change.
- Night and day are two times of day, not an inversion. The crater ember and town lights are the
  scene's only colour; the UI still has no accent (ADR 0008).

Dropped from the preview: the Clear / Low / Sea switch (it existed for choosing). The banner's
own white clouds (`clouds.ts`, the Lovewin feature) are unchanged.

## Readability

The preview's fade behind the reading column is kept. Measured on the real page, by day the cone
is mid-grey and pulled text below its plain-page contrast (`--muted` 3.1:1, `--faint` 2.1:1).
A daylight-only band behind the column (90% page colour, fading out at the sides and above the
sea) restores it (4.7 and 3.2). The cone still shows beside the column and through the clouds;
at night no band is needed because the cone is darker than the page. `mayon.test.ts` holds
`--muted` to 4.5:1 and `--faint` to the 2.7:1 floor accepted in 0008.

## Consequences

- `Clouds.tsx` and the CSS stars are gone; their reduced-motion guarantee moved to MayonSky.
- By day the volcano is quieter than at night. If Jerwin wants it stronger by day, the trade is
  text contrast: darken the text over the band, or narrow the band.
