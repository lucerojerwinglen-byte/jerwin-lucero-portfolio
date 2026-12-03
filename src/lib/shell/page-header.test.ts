import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// 2026-12-03: on every page but Home, drop the "← Home" link (the sidebar is right there on
// desktop), make the title smaller and pull the content up. On phones the sidebar is hidden on inner
// pages, so the Home link stays there as the way back.
const read = (p: string) => readFileSync(join(process.cwd(), p), "utf8");
const css = read("src/styles/shell.css");
const px = (re: RegExp) => Number(re.exec(css)?.[1]);

test("the 'Home' back link is hidden on desktop but kept on phones; other back links stay", () => {
  assert.match(read("src/components/shell/Pages.tsx"), /back-home/, "the Home link is not marked");
  assert.match(css, /@media \(min-width: 901px\)\s*\{\s*\.back-home\s*\{\s*display:\s*none;/);
});

test("the page title is smaller than the old 34px (28px on phones)", () => {
  assert.ok(px(/\.page-title \{[^}]*font-size: calc\((\d+)px/) <= 26);
  assert.ok(px(/\n  \.page-title \{\s*font-size: calc\((\d+)px/) <= 22);
});

test("inner pages start higher: less top padding and a tighter column than the homepage", () => {
  const top = px(/\.shell:has\(\.sidebar-sub\) \.main \{\s*padding-top: (\d+)px/);
  assert.ok(top <= 64, `inner pages start ${top}px down`);
  assert.ok(px(/\.shell:has\(\.sidebar-sub\) \.column \{\s*gap: (\d+)px/) <= 56);
});
