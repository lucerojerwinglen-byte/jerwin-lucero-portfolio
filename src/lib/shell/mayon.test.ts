import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { mayonPalette, mayonScene, renderMayon, MOON, SEA_Y, SUMMIT } from "./mayon";

const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

// A small but realistic canvas: a 1440x900 screen drawn in 4px cells.
const W = 360;
const H = 225;

function frame(night: boolean, t = 0) {
  const out = new Uint8ClampedArray(W * H * 4);
  renderMayon(out, mayonScene(W, H), mayonPalette(night), t);
  return out;
}
const px = (f: Uint8ClampedArray, x: number, y: number) => {
  const o = (Math.round(y) * W + Math.round(x)) * 4;
  return [f[o], f[o + 1], f[o + 2]].join(",");
};
const rgb = (c: readonly number[]) => c.slice(0, 3).join(",");

test("the summit sits where the approved preview put it (70% across, 42% down) and the cone widens to its foot", () => {
  const s = mayonScene(W, H);
  const top = Math.ceil(SUMMIT.y * H);
  assert.ok(s.halfWidth[top - 1] < 0, "nothing above the summit is cone");
  assert.ok(s.halfWidth[top + 2] > 0, "the cone starts at the summit");
  const mid = Math.round(0.7 * H);
  const low = Math.round(0.9 * H);
  assert.ok(s.halfWidth[low] > s.halfWidth[mid] && s.halfWidth[mid] > s.halfWidth[top + 2], "the cone widens downward");
  // A pixel on the cone's centre line just under the summit is a cone (or crater) colour.
  for (const night of [true, false]) {
    const p = mayonPalette(night);
    const allowed = new Set([...p.cone, p.ember, p.acc].map(rgb));
    assert.ok(allowed.has(px(frame(night), SUMMIT.x * W, top + 6)), `cone missing (${night ? "dark" : "light"})`);
  }
});

test("the sea of clouds always closes over the bottom of the screen, in both themes", () => {
  for (const night of [true, false]) {
    const f = frame(night, 37);
    const cloud = rgb(mayonPalette(night).cloudNear);
    for (let y = Math.ceil(SEA_Y * H); y < H; y++)
      for (let x = 0; x < W; x++) assert.equal(px(f, x, y), cloud, `gap in the sea at ${x},${y}`);
  }
});

test("the moon, the stars and the crater ember only come out at night", () => {
  const isMoon = (night: boolean) =>
    mayonPalette(true).moon.map(rgb).includes(px(frame(night), MOON.x * W, MOON.y * H));
  assert.ok(isMoon(true), "no moon at night");
  assert.ok(!isMoon(false), "moon in daylight");

  const count = (f: Uint8ClampedArray, colours: string[]) => {
    let n = 0;
    for (let i = 0; i < f.length; i += 4) if (colours.includes(`${f[i]},${f[i + 1]},${f[i + 2]}`)) n++;
    return n;
  };
  const night = mayonPalette(true);
  const day = mayonPalette(false);
  assert.ok(count(frame(true), night.star.map(rgb)) > 20, "too few stars at night");
  assert.equal(count(frame(false), night.star.map(rgb)), 0, "stars in daylight");
  assert.ok(count(frame(true), [rgb(night.ember)]) > 0, "no ember at night");
  assert.equal(count(frame(false), [rgb(day.ember)]), 0, "ember glowing in daylight");
});

test("it is pixel art: every pixel is opaque and comes from the palette", () => {
  for (const night of [true, false]) {
    const p = mayonPalette(night);
    const palette = new Set(
      [...p.sky, ...p.cone, ...p.moon, ...p.star, p.ridge, p.cloudFar, p.cloudNear, p.ember, p.acc].map(rgb),
    );
    const f = frame(night, 12);
    for (let i = 0; i < f.length; i += 4) {
      assert.equal(f[i + 3], 255, "transparent pixel");
      assert.ok(palette.has(`${f[i]},${f[i + 1]},${f[i + 2]}`), `off-palette colour ${f[i]},${f[i + 1]},${f[i + 2]}`);
    }
  }
});

test("the clouds drift: frames change over time, but the same moment always draws the same picture", () => {
  assert.deepEqual(frame(true, 20), frame(true, 20));
  const a = frame(false, 0);
  const b = frame(false, 20);
  let changed = 0;
  for (let i = 0; i < a.length; i += 4) if (a[i] !== b[i]) changed++;
  assert.ok(changed > 100, `only ${changed} pixels moved in 20 seconds`);
});

test("the only colour is the crater ember; everything else in the scene is grey", () => {
  for (const night of [true, false]) {
    const p = mayonPalette(night);
    for (const c of [...p.sky, ...p.cone, ...p.moon, p.ridge, p.cloudFar, p.cloudNear]) {
      assert.ok(Math.max(...c) - Math.min(...c) <= 16, `tinted colour ${c} (${night ? "dark" : "light"})`);
    }
  }
});

test("the shell draws Mayon behind every page except the résumé, under the reading-column fade", () => {
  const shell = read("src/components/shell/Shell.tsx");
  assert.match(shell, /<MayonSky \/>/);
  assert.doesNotMatch(shell, /<Clouds \/>/, "the reference's white clouds still render");
  assert.doesNotMatch(read("src/app/resume/page.tsx"), /MayonSky|components\/shell/);
  const css = read("src/styles/shell.css");
  assert.match(css, /\.mayon-veil\s*\{[^}]*radial-gradient/, "no fade behind the reading column");
});

test("Mayon stands still under Reduce motion (system or the site's own setting) and rests in background tabs", () => {
  const src = read("src/components/shell/MayonSky.tsx");
  assert.match(src, /reducedMotion\(\)/, "ignores the system setting");
  assert.match(src, /data-motion/, "ignores the site's own Reduce motion setting");
  assert.match(src, /visibilityState|visibilitychange/, "keeps drawing in a hidden tab");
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
  const darkestCone = mayonPalette(false).cone[0];
  const behindText = bg.map((v, i) => v * a + darkestCone[i] * (1 - a));
  // Body grey (--muted) must stay AA; the reference's lightest grey (--faint) keeps the
  // ~2.7:1 floor Jerwin accepted in ADR 0008, rather than dropping to the 2.1 measured without the band.
  assert.ok(ratio([0x6e, 0x6e, 0x73], behindText) >= 4.5, `--muted over the cone: ${ratio([0x6e, 0x6e, 0x73], behindText).toFixed(2)}`);
  assert.ok(ratio([0x8a, 0x8a, 0x8f], behindText) >= 2.7, `--faint over the cone: ${ratio([0x8a, 0x8a, 0x8f], behindText).toFixed(2)}`);
});
