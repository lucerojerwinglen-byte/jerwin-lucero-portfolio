import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// 2026-12-03 (ADR 0040): Jerwi picked, from a clickable preview, squiggle tingle "A", a clean pill that
// turns into the shooter on hover, and web "R1" (braided rope, flared fan), then asked for a narrower fan.
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

test("the fan is narrow: every thread stays inside a cone of at most 72 degrees", async () => {
  const { FAN, makeWebShape } = await import("./web-shape");
  assert.ok(FAN.halfAngle <= 36, `half angle ${FAN.halfAngle} is too wide`);
  for (let seed = 1; seed <= 25; seed++) {
    const dir = (seed * 0.7) % 6.28;
    const { radials } = makeWebShape(seed, dir);
    assert.equal(radials.length, FAN.K);
    for (const r of radials) {
      const off = Math.abs(Math.atan2(Math.sin(r.a - dir), Math.cos(r.a - dir))) * (180 / Math.PI);
      assert.ok(off <= FAN.halfAngle + 1e-9, `seed ${seed}: a thread is ${off.toFixed(1)} degrees off the rope's line`);
      assert.ok(r.L <= FAN.length && r.L > 0);
    }
  }
});

test("a web's shape comes from its seed: same seed, same web; another seed, another web", async () => {
  const { makeWebShape } = await import("./web-shape");
  assert.deepEqual(makeWebShape(7, 1), makeWebShape(7, 1));
  assert.notDeepEqual(makeWebShape(7, 1).radials, makeWebShape(8, 1).radials);
});

test("the rope is clean and thin: no loose loops or fuzz, hairline lines (2026-12-03)", async () => {
  const { ROPE, makeWebShape } = await import("./web-shape");
  const s = makeWebShape(3, 0);
  assert.equal(s.loops.length, 0);
  assert.equal(s.hairs.length, 0);
  assert.ok(ROPE.core <= 1 && ROPE.twist <= 1, "the rope must stay hairline");
  const fx = read("src/lib/shell/web-fx.ts");
  for (const m of fx.matchAll(/lineWidth = (?:e\.r\.main \? )?([\d.]+)/g)) assert.ok(Number(m[1]) <= 1, `a line is ${m[1]}px thick`);
});

test("the web comes out of the button's icon, not above it (2026-12-03)", () => {
  assert.match(read("src/lib/shell/web-fx.ts"), /r\.top \+ r\.height \/ 2/);
  assert.match(read("src/components/shell/Poke.tsx"), /querySelector<HTMLElement>\("\.poke-dot"\)/);
});

test("the tab icon is the photo, not the drawing (2026-12-03)", () => {
  assert.match(read("scripts/make-icons.mjs"), /jerwin-face\.webp/);
});

test("the tingle is five squiggles, each a wavy path", async () => {
  const { TINGLE, tingleD } = await import("./web-shape");
  assert.equal(TINGLE.length, 5);
  for (const deg of TINGLE) assert.match(tingleD(deg), /^M[-\d. ]+(L[-\d. ]+){8}$/);
});

test("web-fx draws smooth lines now: no dither blocks, no screen-edge tingle", () => {
  const fx = read("src/lib/shell/web-fx.ts");
  assert.doesNotMatch(fx, /BAYER|CELL|SENSE_MS|sense\(/);
  assert.match(fx, /from "\.\/web-shape"/);
  assert.match(fx, /devicePixelRatio/, "lines must be crisp on high-density screens");
  assert.match(fx, /css\("--ink"\)/);
});

test("the button is a clean pill that becomes the shooter on hover; the tingle is squiggles over it", () => {
  const tsx = read("src/components/shell/Poke.tsx");
  assert.doesNotMatch(tsx, /poke-glyph|drawWebGlyph/, "the dithered canvas glyph is gone");
  assert.match(tsx, /className="poke-dot"/);
  assert.match(tsx, /is-tingling/);
  assert.match(tsx, /pointerType === "touch"/);
  const css = read("src/styles/shell.css");
  assert.match(css, /\.poke-btn:hover[^{]*\{[^}]*background: var\(--ink\)/);
  assert.match(css, /\.poke-btn:hover \.poke-dot[^{]*\{[^}]*background: var\(--web\)/);
  assert.match(css, /@keyframes poke-draw/);
});

test("red (--web) is drawn by the web canvas and the Thwip! button only, never on other page chrome", () => {
  const css = read("src/styles/shell.css");
  const blocks = css.split("}").filter((b) => b.includes("var(--web)"));
  assert.ok(blocks.length > 0);
  for (const b of blocks) assert.match(b, /\.poke/, `--web used outside the poke: ${b.trim().slice(0, 80)}`);
});
