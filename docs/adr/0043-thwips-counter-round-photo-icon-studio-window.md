# 0043 — "Thwips this month" rolling counter, round zoomed-out photo icon, Dither studio window

Status: active (amends 0027, 0031 and the square tab icon of 2026-12-03)

## Decision
Picked by Jerwin from a clickable preview, 2026-12-03.

1. **Counter.** The label is "Thwips this month" ("Your thwips" when the counter is offline). Each digit
   is its own reel of 0-9 that slides to its digit, so every change rolls (one tap, fast taps, the
   server's total) and only the digits that changed move; changed digits flash the web red. A small red
   "+1" floats up beside the number on each tap. Cells: `src/lib/shell/odometer.ts`.
2. **Tab icon.** Jerwin's black-shirt photo (`jerwin-photo.webp`), the whole head and shoulders, cut to
   a circle (he asked for his photo, zoomed out). `scripts/make-icons.mjs`; apple-icon stays square.
3. **Dither studio.** A centred window over a dimmed page (portal into `<body>`), not a pop-up in the
   sidebar: close button, drop zone, Original/Dithered switch, pixel size 2/3/4/6/8 as numbered choices,
   Change and Save PNG. Maths in `src/lib/shell/dither-studio.ts`: near-white stays paper (no stray dots),
   and see-through pixels are laid on white first (they used to read as black and invert the picture).

## Why
The old odometer rolled only on an exact +1, so fast taps and the server's total snapped. The tight face
crop was a smudge at 16 px. The studio was squeezed into the 400 px sidebar, covered the menu, had no
close button and a "Save PNG" that looked like plain text.

## Cost
The modal has no focus trap beyond `aria-modal`; Tab can leave it. Ten reels of digits per number in the DOM.
