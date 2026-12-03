# 0032 — The Mayon sky is drawn in a Web Worker

Status: retired (replaced by 0037)

## Decision

`MayonSky.tsx` hands its canvas to a Web Worker (`src/lib/shell/mayon.worker.ts`) through
`transferControlToOffscreen()`. The worker runs `createSkyPainter` (`sky-painter.ts`), which calls the
same pure `renderMayon` as before. The page thread only sends small messages: size, theme, motion on/off.
Browsers without `OffscreenCanvas` fall back to the same painter on the main thread. The frame rate is
about 12 a second (was 14); the picture is unchanged.

## Why

Measured in Edge on a production build: drawing the sky took ~290 ms of every second of main-thread time,
on every page, even idle (~30%). Scroll frames and hover motion had to fit in what was left. After the
move, idle cost is ~0 on most pages and slow scroll frames dropped (home 11 to 8, stack 15 to 1,
resources 7 to 0).

## Cost

One extra small script file. The canvas is created from code (not JSX) because a transferred canvas cannot
be used again, and React may run the effect twice in development.
