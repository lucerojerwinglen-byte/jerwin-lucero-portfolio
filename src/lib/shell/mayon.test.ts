import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { conePalette, coneShape, renderCone } from "./cone";

// ADR 0037: the background is a still Mayon (drawn once), MWA-style drifting clouds, and stars at night.

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const rgb = (c: readonly number[]) => c.slice(0, 3).join(",");

// A 1440x900 screen in 3px cells.
const W = 480;
const H = 300;
const frame = (night: boolean, narrow = false) => renderCone(W, H, night, narrow);
const px = (f: Uint8ClampedArray, x: number, y: number) => {
  const o = (Math.round(y) * W + Math.round(x)) * 4;
  return rgb([f[o], f[o + 1], f[o + 2]]);
};

test("the cone starts at the summit (86% across, 38% down on a wide screen) and widens to its foot", () => {
  const s = coneShape(W, H, false);
  assert.equal(Math.round(s.sx), Math.round(0.86 * W));
  assert.equal(Math.round(s.pk), Math.round(0.38 * H));
  const f = frame(false);
  const sky = rgb(conePalette(false).ramp[0]);
  const far = Math.round(s.sx) + 40; // well right of the plume, which trails left
  assert.equal(px(f, far, s.pk - 6), sky, "sky above the summit");
  assert.notEqual(px(f, s.sx, s.pk + 10), sky, "the cone starts at the summit");
  const width = (y: number) => {
    let n = 0;
    for (let x = 0; x < W; x++) if (px(f, x, y) !== sky) n++;
    return n;
  };
  assert.ok(width(0.9 * H) > width(0.6 * H) && width(0.6 * H) > width(s.pk + 12), "the cone widens downward");
});

test("on a narrow screen the volcano moves left and down so it stays in view", () => {
  const wide = coneShape(W, H, false);
  const narrow = coneShape(W, H, true);
  assert.ok(narrow.sx < wide.sx && narrow.pk > wide.pk);
});

test("it is pixel art: opaque, deterministic, every pixel from the palette, and nothing but grey", () => {
  for (const night of [true, false]) {
    const p = conePalette(night);
    const colours = [...p.ramp, p.plumeBody, p.plumeFringe];
    const palette = new Set(colours.map(rgb));
    for (const c of colours) assert.ok(Math.max(...c) - Math.min(...c) <= 16, `tinted colour ${c}`);
    const f = frame(night);
    assert.deepEqual(f, frame(night), "same picture every time (it is drawn once, never animated)");
    for (let i = 0; i < f.length; i += 4) {
      assert.equal(f[i + 3], 255, "transparent pixel");
      assert.ok(palette.has(rgb([f[i], f[i + 1], f[i + 2]])), `off-palette colour at ${i / 4}`);
    }
  }
});

test("the old animated sky (renderer, worker, painter) is gone, and nothing draws on a loop", () => {
  for (const f of ["mayon.ts", "mayon.worker.ts", "sky-painter.ts", "sky-painter.test.ts"])
    assert.ok(!existsSync(join(process.cwd(), "src/lib/shell", f)), `${f} is still there`);
  const comp = read("src/components/shell/MayonSky.tsx");
  assert.doesNotMatch(comp, /new Worker\(|transferControlToOffscreen|renderMayon|requestAnimationFrame|setInterval/);
  assert.match(comp, /renderCone\(/);
});

test("the clouds are the repo's own generator, drifting by a Web Animation (no per-frame JS)", () => {
  const comp = read("src/components/shell/MayonSky.tsx");
  assert.match(comp, /cloudField\(/);
  assert.match(comp, /paintField\(/);
  assert.match(comp, /TIERS/);
  assert.match(comp, /\.animate\(/);
  const css = read("src/styles/shell.css");
  assert.match(css, /html\.dark \.sky-clouds\s*\{[^}]*filter:\s*invert\(1\)/, "clouds do not invert at night");
});

test("stars show at night only, in soft white, and stand still under Reduce motion", () => {
  const css = read("src/styles/shell.css");
  assert.match(css, /\.sky-stars\s*\{[^}]*display:\s*none/, "stars visible by day");
  assert.match(css, /html\.dark \.sky-stars\s*\{[^}]*display:\s*block/, "no stars at night");
  assert.match(css, /\.sky-stars[^{]*\{[^}]*#d8d8de/i, "stars are not the soft white");
  assert.match(css, /\[data-motion="reduce"\][^{]*\.sky-stars[^{]*\{[^}]*animation:\s*none/, "twinkle ignores the site's setting");
  const reduced = css.slice(css.indexOf("@media (prefers-reduced-motion: reduce)"));
  assert.ok(reduced.includes(".sky-stars"), "twinkle ignores the system setting");
});

test("the shell draws the background behind every page, under the reading-column fade", () => {
  const shell = read("src/components/shell/Shell.tsx");
  assert.match(shell, /<MayonSky \/>/);
  assert.doesNotMatch(shell, /<Clouds \/>/);
  assert.match(read("src/styles/shell.css"), /\.mayon-veil\s*\{[^}]*radial-gradient/, "no fade behind the reading column");
});

test("the clouds stand still under Reduce motion (system or the site's setting) and the cone repaints on theme change", () => {
  const src = read("src/components/shell/MayonSky.tsx");
  assert.match(src, /reducedMotion\(\)/, "ignores the system setting");
  assert.match(src, /data-motion/, "ignores the site's own Reduce motion setting");
  assert.match(src, /MutationObserver/, "does not repaint when the theme changes");
});

test("by day, text over the volcano keeps its plain-page contrast (the band behind the column)", () => {
  // Same maths as palette.test.ts: WCAG relative luminance.
  const lum = ([r, g, b]: readonly number[]) => {
    const ch = (v: number) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
  };
  const ratio = (a: readonly number[], b: readonly number[]) => {
    const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
    return (hi + 0.05) / (lo + 0.05);
  };
  const css = read("src/styles/shell.css");
  const band = /html:not\(\.dark\) \.mayon-veil::after\s*\{[^}]*--band: color-mix\(in srgb, var\(--bg\) (\d+)%/.exec(css);
  assert.ok(band, "no daylight band behind the reading column");
  const a = Number(band[1]) / 100;
  const bg = [0xfc, 0xfc, 0xfb];
  const ramp = conePalette(false).ramp;
  const darkestCone = ramp[ramp.length - 1]; // by day the ramp runs light to dark
  const behindText = bg.map((v, i) => v * a + darkestCone[i] * (1 - a));
  assert.ok(ratio([0x6e, 0x6e, 0x73], behindText) >= 4.5, `--muted over the cone: ${ratio([0x6e, 0x6e, 0x73], behindText).toFixed(2)}`);
  assert.ok(ratio([0x8a, 0x8a, 0x8f], behindText) >= 2.7, `--faint over the cone: ${ratio([0x8a, 0x8a, 0x8f], behindText).toFixed(2)}`);
});
