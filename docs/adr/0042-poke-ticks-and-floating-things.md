# 0042 — Thwip!: red ticks and one floating thing, no web

Status: active (replaces the web in 0040; the tingle and the pill stay)

## Decision
Clicking Thwip! no longer shoots a web. Eight red ticks burst from the red icon and ONE thing floats up
from the top of the button and fades (0.9 s, random drift and tilt): Jerwin's face, the Claude icon, the
Claude Code icon, the Tambi icon, the Lovewin icon, the web icon, or the word "THWIP!" (random, never the
same twice in a row). The click sound is now a cute rising boop with a tiny ting as the thing floats up.
Picked by Jerwin from clickable previews, 2026-12-03. Idea of one float per click: marwieang.com/services
(behaviour only; code and art are ours). Cursor and the site-wide click effect are unchanged.

## Why
He wanted something simpler and cleaner than the web, with personality.

## Cost
`web-fx.ts` and the web shapes are deleted (canvas, rope, fan). Claude/Claude Code keep their brand
colours and the app icons are coloured, so each click briefly shows more colour than the neutral site;
a test still keeps red (`--web`) to the Thwip! pieces. Small copies live in `public/images/poke/`.
`FLOATS` in `src/lib/shell/poke-fx.ts` is the one list to edit.
