import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Reads the palette straight out of document.css, so the check runs against the
// colours that actually ship, in both themes.

const css = readFileSync(join(process.cwd(), "src/styles/document.css"), "utf8");
const homeCss = readFileSync(join(process.cwd(), "src/styles/shell.css"), "utf8");

function block(selector: string, source = css): Record<string, string> {
  const escaped = selector.replace(/[.():]/g, (c) => `\\${c}`);
  const re = new RegExp(`(^|\\n)${escaped}\\s*\\{([^}]*)\\}`, "g");
  for (const m of source.matchAll(re)) {
    if (!m[2].includes("--page:")) continue;
    const tokens: Record<string, string> = {};
    for (const t of m[2].matchAll(/--([\w-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)) tokens[t[1]] = t[2];
    return tokens;
  }
  throw new Error(`no palette block for ${selector}`);
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

// [text token, background token]: every pairing the page actually draws.
const PAIRS: [string, string][] = [
  ["ink", "page"],
  ["muted", "page"],
  ["faint", "page"], // running heads, folios, tags
  ["pen", "page"], // links, margin notes
  ["live", "page"],
  ["error", "page"], // form validation messages
  ["ink", "canvas"], // outline and toolbar sit on the desk, not the paper
  ["muted", "canvas"],
  ["pen", "canvas"],
  ["ink", "hit"], // find-in-document highlight
  ["on-ink", "ink"], // the dark "PDF" button
];

function saturation(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return Math.max(r, g, b) - Math.min(r, g, b);
}

test("one accent: pen blue is the only colour besides status (live, error) and the find highlight", () => {
  const p = block(":root");
  const chromatic = Object.entries(p)
    .filter(([, hex]) => saturation(hex) > 24)
    .map(([k]) => k)
    .sort();
  assert.deepEqual(chromatic, ["error", "hit", "live", "pen"]);
});

for (const [theme, selector] of [
  ["light (paper)", ":root"],
  ["dark (reading lamp)", ".dark"],
] as const) {
  test(`${theme}: every text/background pair meets WCAG AA (4.5:1)`, () => {
    const p = block(selector);
    const failures: string[] = [];
    for (const [fg, bg] of PAIRS) {
      assert.ok(p[fg], `${theme} is missing --${fg}`);
      assert.ok(p[bg], `${theme} is missing --${bg}`);
      const ratio = contrast(p[fg], p[bg]);
      if (ratio < 4.5) failures.push(`--${fg} on --${bg}: ${ratio.toFixed(2)}:1`);
    }
    assert.deepEqual(failures, []);
  });
}

// ADR 0005/0008: the shell is neutrals only. Its tokens override the résumé's on
// html:has(.shell-page), so components reused from the résumé (typing test, reply form) follow,
// and blog posts (still on document.css) are never touched.
// --faint and --subtle are left out on purpose: see the exception test below.
const HOME_PAIRS: [string, string][] = [
  ["ink", "page"],
  ["muted", "page"],
  ["pen", "page"], // links: same as ink in the shell
  ["live", "page"],
  ["error", "page"],
  ["ink", "canvas"], // canvas = the card surface
  ["muted", "canvas"],
  ["on-ink", "ink"], // the dark pill buttons
];

// The one AA exception (ADR 0008). On 2026-11-27 Jerwin chose the reference site's exact
// --faint and --subtle (dates, row tags, counts, nav labels) over the 4.5:1 floor; they
// measure about 2.7-4.1:1. Pinned, so they can't drift lighter (or quietly change) unnoticed.
test("shell: --faint and --subtle are exactly the reference's greys (a recorded AA exception)", () => {
  assert.deepEqual(
    (({ faint, subtle }) => ({ faint, subtle }))(block("html:has(.shell-page)", homeCss)),
    { faint: "#8a8a8f", subtle: "#9a9a9e" },
  );
  assert.deepEqual(
    (({ faint, subtle }) => ({ faint, subtle }))(block("html.dark:has(.shell-page)", homeCss)),
    { faint: "#737379", subtle: "#66666c" },
  );
});

test("shell: no accent, only status colours (live, error)", () => {
  const p = block("html:has(.shell-page)", homeCss);
  const chromatic = Object.entries(p)
    .filter(([, hex]) => saturation(hex) > 24)
    .map(([k]) => k)
    .sort();
  assert.deepEqual(chromatic, ["error", "live", "web"]); // "web": the Spider-Man poke red (ADR 0027), used by the poke only
});

for (const [theme, selector] of [
  ["shell light", "html:has(.shell-page)"],
  ["shell dark", "html.dark:has(.shell-page)"],
] as const) {
  test(`${theme}: every text/background pair meets WCAG AA (4.5:1)`, () => {
    const p = block(selector, homeCss);
    const failures: string[] = [];
    for (const [fg, bg] of HOME_PAIRS) {
      assert.ok(p[fg], `${theme} is missing --${fg}`);
      assert.ok(p[bg], `${theme} is missing --${bg}`);
      const ratio = contrast(p[fg], p[bg]);
      if (ratio < 4.5) failures.push(`--${fg} on --${bg}: ${ratio.toFixed(2)}:1`);
    }
    assert.deepEqual(failures, []);
  });
}

test("contrast maths matches known values", () => {
  assert.equal(contrast("#000000", "#ffffff").toFixed(1), "21.0");
  assert.equal(contrast("#777777", "#ffffff").toFixed(2), "4.48");
});
