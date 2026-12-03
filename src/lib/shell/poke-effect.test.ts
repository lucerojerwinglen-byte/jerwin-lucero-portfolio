import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

// 2026-12-03 (ADR 0040): Jerwi picked, from a clickable preview, squiggle tingle "A", a clean pill that
// turns into the shooter on hover, and web "R1" (braided rope, flared fan), then asked for a narrower fan.
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");

test("the web is gone: no canvas, no rope, no fan (2026-12-03, ADR 0042)", () => {
  assert.ok(!existsSync(join(process.cwd(), "src/lib/shell/web-fx.ts")), "web-fx.ts should be deleted");
  assert.ok(!existsSync(join(process.cwd(), "src/lib/shell/web-shape.ts")), "web-shape.ts should be deleted");
  const tsx = read("src/components/shell/Poke.tsx");
  assert.doesNotMatch(tsx, /<canvas|createWebFx|createPortal/);
});

test("each click floats exactly the seven things Jerwin chose, never the same one twice in a row", async () => {
  const { FLOATS, pickFloat } = await import("./poke-fx");
  assert.deepEqual(
    FLOATS.map((f) => f.id),
    ["face", "claude", "claude-code", "tambi", "lovewin", "web", "word"],
  );
  let last: string | null = null;
  for (let i = 0; i < 200; i++) {
    const f = pickFloat(Math.random, last);
    assert.notEqual(f.id, last);
    last = f.id;
  }
  assert.equal(pickFloat(() => 0, null).id, "face");
  assert.equal(pickFloat(() => 0.999, null).id, "word");
});

test("every floating picture exists on disk", async () => {
  const { FLOATS } = await import("./poke-fx");
  for (const f of FLOATS) if (f.src) assert.ok(existsSync(join(process.cwd(), "public", f.src)), f.src);
});

test("eight ticks burst out evenly from the icon", async () => {
  const { TICKS, tickAngles } = await import("./poke-fx");
  assert.equal(TICKS, 8);
  const a = tickAngles();
  assert.equal(a.length, 8);
  assert.equal(new Set(a).size, 8);
  assert.ok(a.every((d) => d >= 0 && d < 360));
});

test("the burst starts at the red icon and floats up from the button's top; the css keyframes exist", () => {
  const fx = read("src/lib/shell/poke-fx.ts");
  assert.match(fx, /\.poke-dot/);
  assert.match(fx, /className = "poke-fx/);
  const css = read("src/styles/shell.css");
  assert.match(css, /@keyframes poke-float/);
  assert.match(css, /@keyframes poke-tick/);
});

test("the tingle is five squiggles, each a wavy path", async () => {
  const { TINGLE, tingleD } = await import("./tingle");
  assert.equal(TINGLE.length, 5);
  for (const deg of TINGLE) assert.match(tingleD(deg), /^M[-\d. ]+(L[-\d. ]+){8}$/);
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

test("red (--web) is used by the Thwip! button, its ticks and its counter only, never on other page chrome", () => {
  const css = read("src/styles/shell.css");
  const blocks = css.split("}").filter((b) => b.includes("var(--web)"));
  assert.ok(blocks.length > 0);
  for (const b of blocks) assert.match(b, /\.poke/, `--web used outside the poke: ${b.trim().slice(0, 80)}`);
});

test("the poke sounds are short and cute: a rising boop and a tiny ting, each under half a second (2026-12-03)", () => {
  for (const f of ["thwip", "drop"]) {
    const b = readFileSync(join(process.cwd(), `public/sounds/poke/${f}.mp3`));
    assert.ok(b.length > 500 && b.length < 8000, `${f}.mp3 is ${b.length} bytes`);
  }
});
