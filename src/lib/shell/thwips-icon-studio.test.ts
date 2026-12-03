import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// Three fixes picked from the clickable preview (2026-12-03): the "Thwips this month" counter rolls
// digit by digit, the tab icon is the black-shirt photo zoomed out in a circle, and the Dither studio
// opens as a centred window.
const read = (f: string) => readFileSync(f, "utf8");

/* ---------------------------------------------------------------- counter */

test("the counter says thwips, not webs", () => {
  const src = read("src/components/shell/Poke.tsx");
  assert.match(src, /\{mode === "local" \? "Your thwips" : "Thwips this month"\}/);
  assert.doesNotMatch(src, /Webs this month|Your webs/);
});

test("odometerCells splits a total into digits and commas, one cell each", async () => {
  const { odometerCells } = await import("./odometer");
  assert.deepEqual(odometerCells(1060), ["1", ",", "0", "6", "0"]);
  assert.deepEqual(odometerCells(7), ["7"]);
  assert.deepEqual(odometerCells(12345), ["1", "2", ",", "3", "4", "5"]);
  assert.deepEqual(odometerCells(0), ["0"]);
});

test("every change rolls, not only an exact +1: one reel per digit, and an opt-in +1 float", () => {
  const src = read("src/components/shell/Poke.tsx");
  assert.match(src, /odometerCells/);
  assert.match(src, /odo-reel/);
  assert.doesNotMatch(src, /value === shown\.current \+ 1/, "the old exact-+1 rule made fast taps and server totals snap");
  assert.match(src, /poke-plus/, "a small red +1 floats up on each tap");
  const css = read("src/styles/shell.css");
  assert.match(css, /\.odo-reel \{[^}]*transition: transform/, "the reel slides, so a new target mid-roll just retargets");
  const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.ok(reduced.includes(".odo-reel"), "no rolling for reduced motion");
});

/* ---------------------------------------------------------------- tab icon */

test("the tab icon is the black-shirt photo zoomed out to head and shoulders, cut to a circle", async () => {
  assert.match(read("scripts/make-icons.mjs"), /jerwin-photo\.webp/);
  const sharp = (await import("sharp")).default;
  const { data, info } = await sharp("src/app/icon.png").ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  assert.ok(info.width >= 256);
  assert.equal(data[3], 0, "the corner is see-through: the icon is round");
  // Zoomed out: the black shirt fills much of the bottom third (the old tight crop had almost none).
  let shirt = 0;
  const from = Math.floor((info.height * 2) / 3);
  for (let y = from; y < info.height; y++)
    for (let x = 0; x < info.width; x++) {
      const i = (y * info.width + x) * 4;
      if (data[i + 3] > 200 && data[i] < 50 && data[i + 1] < 50 && data[i + 2] < 50) shirt++;
    }
  const share = shirt / ((info.height - from) * info.width);
  assert.ok(share > 0.25, `only ${(100 * share).toFixed(1)}% shirt in the bottom third`);
});

/* ---------------------------------------------------------------- dither studio */

test("dither: near-white stays paper (no stray dots), black is all ink, mid grey is half", async () => {
  const { inkAt, PIXEL_SIZES } = await import("./dither-studio");
  assert.deepEqual(PIXEL_SIZES, [2, 3, 4, 6, 8]);
  const cover = (dark: number) => {
    let n = 0;
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) if (inkAt(dark, x, y)) n++;
    return n;
  };
  assert.equal(cover(0.05), 0, "a near-white background must not leave stray dots");
  assert.equal(cover(1), 16);
  assert.equal(cover(0.5), 8);
});

test("the Dither studio opens as a centred window with a close button, a drop zone and clear controls", () => {
  const panel = read("src/components/shell/StudioPanel.tsx");
  assert.match(panel, /createPortal/, "outside the sidebar card, so it can sit in the middle of the screen");
  assert.match(panel, /aria-modal="true"/);
  assert.match(panel, /aria-label="Close"/);
  assert.match(panel, /useDismiss/);
  const studio = read("src/components/shell/DitherStudio.tsx");
  assert.match(studio, /onDrop/, "a picture can be dropped in");
  assert.match(studio, /PIXEL_SIZES\.map/, "pixel size is a row of numbered choices, not a bare slider");
  assert.match(studio, /Original/);
  assert.match(studio, /Dithered/);
  assert.match(studio, /Save PNG/);
  assert.match(read("src/styles/shell.css"), /\.studio-modal \{/);
});
