# 0040 — Thwip! redesign: squiggle tingle, pill that becomes the shooter, braided web

Status: active (amends 0027)

## Decision

From Jerwin's picks on 2026-12-03 (three clickable previews: tingle "A", button "1 then 2", web "R1",
then "the fan is not so wide"):

1. **Tingle:** five short wavy red strokes draw out above the button, twice (like the Spider-Verse
   frame). The red glow around the whole screen edge is gone. Still once per 2 s, never on touch, none
   for reduced motion.
2. **Button:** a clean pill by default; on hover (or keyboard focus) it turns dark with a red round
   "trigger" holding the web icon. The dithered canvas glyph is replaced by a small SVG icon.
3. **Web:** a braided rope (3 twisted fibres, 6 loose loops, fuzz) shot on the same 150 ms arc, which
   flares into a **narrow fan** (13 threads inside a 68 degree cone, 105 px long) with sagging
   cross-threads and a bead at each knot. Same bounce, ~3 s hold and 1 s fade as before; the fade now
   retracts the rope instead of dissolving through Bayer. Drawn in `ink` (white in dark mode).
4. **Red (`--web`)** may now be used by the Thwip! button, its tingle and its counter (it was canvas-only
   in 0027). It is still not used on any other page chrome; a test enforces that.

## Why

The dithered web read as a pixel toy; he wanted the rope and web to look like the Insomniac games, and
the full-screen red swell was noisy next to a small button.

## Cost

This web is smooth lines, so it leaves the site's 3px dither style on purpose. Shapes live in
`src/lib/shell/web-shape.ts` (pure, tested); `FAN.halfAngle` is the one number to change if the fan
should be wider or narrower. The specks that flew off on impact and the `sense()` canvas code are removed.
