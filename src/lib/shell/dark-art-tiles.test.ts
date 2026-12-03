import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// 2026-12-03: in dark mode the dithered pictures sat on light tiles and nearly vanished, because
// `.dark .art { filter: invert() }` inverts the tile background painted on the same <img>.
const css = readFileSync(join(process.cwd(), "src/styles/shell.css"), "utf8");
const rule = (sel: string) => {
  const at = css.indexOf(`
${sel} {`);
  return at < 0 ? "" : css.slice(at, css.indexOf("}", at));
};

test("dark tiles behind inverted art are pre-flipped, so they end up dark", () => {
  const tile = css.match(/\.dark[^{]*\{[^}]*--tile: (#[0-9a-f]{6})/i)?.[1];
  assert.ok(tile, "no dark --tile found");
  const flip = (hex: string) =>
    "#" + [1, 3, 5].map((i) => (255 - parseInt(hex.slice(i, i + 2), 16)).toString(16).padStart(2, "0")).join("");
  assert.match(css, new RegExp(`--tile-flip: ${flip(tile!)}`, "i"), "--tile-flip must be the inverse of the dark --tile");
  for (const sel of [".rolo-art", ".about-art"]) {
    const name = sel.slice(1);
    assert.match(css, new RegExp(String.raw`\.dark \.${name}[^{]*\{[^}]*background: var\(--tile-flip\)`), `${sel} keeps a light tile in dark mode`);
  }
});

test("service art keeps its dark-mode invert while it animates", () => {
  assert.match(rule(".art"), /filter: var\(--art-filter\)/);
  assert.match(css, /@keyframes art-flick \{[^}]*var\(--art-filter\)/);
});

test("dithered row thumbnails get the same pre-flipped tile", () => {
  assert.match(css, /\.dark canvas\.thumb \{[^}]*background: var\(--tile-flip\)/);
});
